/**
 * Build-time OKLCH design token generator & WCAG 2.2 AA contrast verifier (using Culori).
 * Generates src/styles/tokens.css with dual surfaces (paper | blueprint) and 12 Silk Road station tokens.
 */
import fs from 'node:fs';
import path from 'node:path';
import { formatHex, oklch, wcagContrast } from 'culori';

const ANCHORS = {
  paper: '#F6F3EA',
  ink: '#0F1E3A',
  blueprint: '#0B3566',
  cobalt: '#0F4C81',
  chalk: '#EAF2FF',
  saffron: '#F5A800',
  glaze: '#19B7A6',
  coral: '#E4572E',
};

const STATION_IDS = [
  'samarqand',
  'buxoro',
  'xiva',
  'nukus',
  'navoiy',
  'qarshi',
  'termiz',
  'jizzax',
  'guliston',
  'andijon',
  'fargona',
  'toshkent',
];

function tuneForContrast(baseHexOrOklch, bgHex, minRatio, direction) {
  const base = typeof baseHexOrOklch === 'string' ? oklch(baseHexOrOklch) : baseHexOrOklch;
  const current = { mode: 'oklch', l: base.l, c: base.c, h: base.h ?? 0 };
  for (let i = 0; i < 80; i += 1) {
    const candidateHex = formatHex(current);
    if (wcagContrast(candidateHex, bgHex) >= minRatio) {
      return candidateHex.toUpperCase();
    }
    current.l = Math.max(0.08, Math.min(0.95, current.l + direction * 0.015));
  }
  return formatHex(current).toUpperCase();
}

function deriveSurfaceScale() {
  const paperBase = oklch(ANCHORS.paper);
  const paperRaised = formatHex({
    ...paperBase,
    l: Math.min(0.992, paperBase.l + 0.032),
    c: paperBase.c * 0.55,
  }).toUpperCase();
  const paperInset = formatHex({
    ...paperBase,
    l: paperBase.l - 0.055,
    c: paperBase.c * 1.45,
  }).toUpperCase();
  const inkMuted = tuneForContrast('#4B5C78', ANCHORS.paper, 7.0, -1);

  const bpBase = oklch(ANCHORS.blueprint);
  const bpDeep = formatHex({
    ...bpBase,
    l: Math.max(0.18, bpBase.l - 0.08),
    c: bpBase.c * 0.92,
  }).toUpperCase();
  const bpRaised = formatHex({
    ...bpBase,
    l: Math.min(0.42, bpBase.l + 0.065),
    c: bpBase.c * 0.95,
  }).toUpperCase();
  const chalkMuted = tuneForContrast('#B6CCE8', bpRaised, 5.2, 1);

  const cobaltDepth = formatHex({ ...oklch(ANCHORS.cobalt), l: oklch(ANCHORS.cobalt).l - 0.12 }).toUpperCase();
  const saffronDepth = formatHex({ ...oklch(ANCHORS.saffron), l: oklch(ANCHORS.saffron).l - 0.2 }).toUpperCase();
  const glazeDepth = formatHex({ ...oklch(ANCHORS.glaze), l: oklch(ANCHORS.glaze).l - 0.17 }).toUpperCase();
  const coralDepth = formatHex({ ...oklch(ANCHORS.coral), l: oklch(ANCHORS.coral).l - 0.17 }).toUpperCase();

  const okInkPaper = tuneForContrast(ANCHORS.glaze, paperRaised, 5.2, -1);
  const warnInkPaper = tuneForContrast('#C76C00', paperRaised, 5.0, -1);
  const dangerInkPaper = tuneForContrast(ANCHORS.coral, paperRaised, 5.1, -1);
  const infoInkPaper = tuneForContrast(ANCHORS.cobalt, paperRaised, 5.4, -1);
  const rewardInkPaper = tuneForContrast(ANCHORS.saffron, paperRaised, 4.8, -1);

  const okInkBlueprint = tuneForContrast(ANCHORS.glaze, bpRaised, 5.4, 1);
  const warnInkBlueprint = tuneForContrast('#F5A800', bpRaised, 5.0, 1);
  const dangerInkBlueprint = tuneForContrast(ANCHORS.coral, bpRaised, 5.2, 1);
  const infoInkBlueprint = tuneForContrast('#66B3FF', bpRaised, 5.4, 1);
  const rewardInkBlueprint = tuneForContrast(ANCHORS.saffron, bpRaised, 4.8, 1);

  // 12 harmonized OKLCH station hues (same C/L rhythm, verified contrast on both surfaces)
  const stationTokens = STATION_IDS.map((id, idx) => {
    const hue = (25 + idx * 28) % 360;
    const onPaper = tuneForContrast({ mode: 'oklch', l: 0.52, c: 0.135, h: hue }, paperRaised, 4.8, -1);
    const onBlueprint = tuneForContrast({ mode: 'oklch', l: 0.78, c: 0.135, h: hue }, bpRaised, 5.2, 1);
    return { id, hue, onPaper, onBlueprint };
  });

  return {
    paperRaised,
    paperInset,
    inkMuted,
    bpDeep,
    bpRaised,
    chalkMuted,
    cobaltDepth,
    saffronDepth,
    glazeDepth,
    coralDepth,
    okInkPaper,
    warnInkPaper,
    dangerInkPaper,
    infoInkPaper,
    rewardInkPaper,
    okInkBlueprint,
    warnInkBlueprint,
    dangerInkBlueprint,
    infoInkBlueprint,
    rewardInkBlueprint,
    stationTokens,
  };
}

const s = deriveSurfaceScale();

const checks = [
  ['ink on paper', ANCHORS.ink, ANCHORS.paper],
  ['ink-muted on paper', s.inkMuted, ANCHORS.paper],
  ['cobalt on paper', ANCHORS.cobalt, ANCHORS.paper],
  ['ok-ink on paper-raised', s.okInkPaper, s.paperRaised],
  ['warn-ink on paper-raised', s.warnInkPaper, s.paperRaised],
  ['danger-ink on paper-raised', s.dangerInkPaper, s.paperRaised],
  ['info-ink on paper-raised', s.infoInkPaper, s.paperRaised],
  ['chalk on blueprint', ANCHORS.chalk, ANCHORS.blueprint],
  ['chalk-muted on blueprint-raised', s.chalkMuted, s.bpRaised],
  ['ok-ink on blueprint-raised', s.okInkBlueprint, s.bpRaised],
  ['warn-ink on blueprint-raised', s.warnInkBlueprint, s.bpRaised],
  ['danger-ink on blueprint-raised', s.dangerInkBlueprint, s.bpRaised],
  ['info-ink on blueprint-raised', s.infoInkBlueprint, s.bpRaised],
  ['reward-ink on blueprint-raised', s.rewardInkBlueprint, s.bpRaised],
  ...s.stationTokens.flatMap((st) => [
    [`station-${st.id} on paper-raised`, st.onPaper, s.paperRaised],
    [`station-${st.id} on blueprint-raised`, st.onBlueprint, s.bpRaised],
  ]),
];

for (const [name, fg, bg] of checks) {
  const ratio = wcagContrast(fg, bg);
  if (ratio < 4.5) {
    throw new Error(`WCAG AA failure for ${name}: ${ratio.toFixed(2)}:1 (${fg} on ${bg})`);
  }
}
console.log(`WCAG AA PASS for all ${checks.length} token pairs (>= 4.5:1).`);

const stationVarsPaper = s.stationTokens
  .map((st) => `    --station-${st.id}: ${st.onPaper};`)
  .join('\n');
const stationVarsBlueprint = s.stationTokens
  .map((st) => `    --station-${st.id}: ${st.onBlueprint};`)
  .join('\n');

const css = `/* AUTO-GENERATED by scripts/generate-tokens.mjs (Culori OKLCH + WCAG AA) */
@layer tokens {
  :root {
    --c-paper: ${ANCHORS.paper};
    --c-paper-elevated: ${s.paperRaised};
    --c-paper-inset: ${s.paperInset};
    --c-ink: ${ANCHORS.ink};
    --c-ink-muted: ${s.inkMuted};

    --c-blueprint: ${ANCHORS.blueprint};
    --c-blueprint-deep: ${s.bpDeep};
    --c-blueprint-raised: ${s.bpRaised};
    --c-cobalt: ${ANCHORS.cobalt};
    --c-cobalt-depth: ${s.cobaltDepth};
    --c-chalk: ${ANCHORS.chalk};
    --c-chalk-muted: ${s.chalkMuted};

    --c-saffron: ${ANCHORS.saffron};
    --c-saffron-depth: ${s.saffronDepth};
    --c-glaze: ${ANCHORS.glaze};
    --c-glaze-depth: ${s.glazeDepth};
    --c-coral: ${ANCHORS.coral};
    --c-coral-depth: ${s.coralDepth};

    --r-chip: 8px;
    --r-card: 14px;
    --r-panel: 22px;

    --text-micro: clamp(0.875rem, 0.85rem + 0.12vw, 0.9375rem);
    --text-body: clamp(1.0625rem, 1.02rem + 0.18vw, 1.125rem);
    --text-h2: clamp(1.5rem, 1.2rem + 1.3vw, 2.25rem);
    --text-hero: clamp(2rem, 1.25rem + 2.8vw, 3.25rem);

    --dur-instant: 90ms;
    --dur-fast: 160ms;
    --dur-base: 260ms;
    --dur-slow: 420ms;

    --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
    --spring-soft: linear(0, 0.037 4.5%, 0.127 9.1%, 0.246 13.6%, 0.376 18.2%, 0.504 22.7%, 0.622 27.3%, 0.726 31.8%, 0.813 36.4%, 0.883 40.9%, 0.937 45.5%, 0.977 50%, 1.005 54.5%, 1.023 59.1%, 1.033 63.6%, 1.038 68.2%, 1.038 72.7%, 1.036 77.3%, 1.032 81.8%, 1.027 86.4%, 1.022 90.9%, 1.017 95.5%, 1);
    --spring-pop: linear(0, 0.062 4.5%, 0.213 9.1%, 0.404 13.6%, 0.599 18.2%, 0.774 22.7%, 0.916 27.3%, 1.019 31.8%, 1.085 36.4%, 1.118 40.9%, 1.126 45.5%, 1.117 50%, 1.097 54.5%, 1.073 59.1%, 1.048 63.6%, 1.026 68.2%, 1.009 72.7%, 0.996 77.3%, 0.989 81.8%, 0.985 86.4%, 0.984 90.9%, 0.985 95.5%, 1);
  }

  [data-surface="paper"] {
    --surface: var(--c-paper);
    --surface-raised: var(--c-paper-elevated);
    --surface-inset: var(--c-paper-inset);
    --on-surface: var(--c-ink);
    --on-surface-muted: var(--c-ink-muted);
    --line: oklch(23.5% 0.056 260 / 0.18);
    --line-strong: oklch(23.5% 0.056 260 / 0.36);
    --accent: var(--c-cobalt);
    --accent-depth: var(--c-cobalt-depth);
    --on-accent: #FFFFFF;
    --reward: var(--c-saffron);
    --reward-ink: ${s.rewardInkPaper};
    --ok: var(--c-glaze);
    --ok-ink: ${s.okInkPaper};
    --warn: var(--c-coral);
    --warn-ink: ${s.dangerInkPaper};
    --info-ink: ${s.infoInkPaper};
${stationVarsPaper}
    --sh-1: 0 2px 0 oklch(23.5% 0.056 260 / 0.12);
    --sh-2: 0 4px 10px -2px oklch(23.5% 0.056 260 / 0.12), 0 2px 0 oklch(23.5% 0.056 260 / 0.14);
    --sh-3: 0 12px 24px -8px oklch(23.5% 0.056 260 / 0.16), 0 3px 0 oklch(23.5% 0.056 260 / 0.15);
  }

  [data-surface="blueprint"] {
    --surface: var(--c-blueprint);
    --surface-raised: var(--c-blueprint-raised);
    --surface-inset: var(--c-blueprint-deep);
    --on-surface: var(--c-chalk);
    --on-surface-muted: var(--c-chalk-muted);
    --line: oklch(95.5% 0.018 254 / 0.22);
    --line-strong: oklch(95.5% 0.018 254 / 0.48);
    --accent: var(--c-saffron);
    --accent-depth: var(--c-saffron-depth);
    --on-accent: var(--c-ink);
    --reward: var(--c-saffron);
    --reward-ink: ${s.rewardInkBlueprint};
    --ok: var(--c-glaze);
    --ok-ink: ${s.okInkBlueprint};
    --warn: var(--c-coral);
    --warn-ink: ${s.dangerInkBlueprint};
    --info-ink: ${s.infoInkBlueprint};
${stationVarsBlueprint}
    --sh-1: 0 2px 0 oklch(16% 0.06 256 / 0.45);
    --sh-2: 0 6px 14px -4px oklch(16% 0.06 256 / 0.5), 0 2px 0 oklch(16% 0.06 256 / 0.55);
    --sh-3: 0 14px 28px -8px oklch(14% 0.06 256 / 0.58), 0 4px 0 oklch(14% 0.06 256 / 0.6);
  }
}
`;

fs.mkdirSync(path.resolve('src/styles'), { recursive: true });
fs.writeFileSync(path.resolve('src/styles/tokens.css'), css, 'utf8');
console.log('Generated src/styles/tokens.css');

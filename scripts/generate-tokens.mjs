/**
 * Build-time OKLCH design token generator & WCAG 2.2 AA contrast verifier (using Culori).
 * Generates src/styles/tokens.css using Section 7.3 palette:
 * Kobalt #1B3A9E, Feruza #12A39A, Sirli oq #F5F8FC, Siyoh #0F1A33, Zarhal #E3A21A, Anor #C2412D.
 */
import fs from 'node:fs';
import path from 'node:path';
import { formatHex, oklch, wcagContrast } from 'culori';

const ANCHORS = {
  sirliOq: '#F5F8FC',
  siyoh: '#0F1A33',
  kobalt: '#1B3A9E',
  feruza: '#12A39A',
  zarhal: '#E3A21A',
  anor: '#C2412D',
  chalk: '#EAF2FF',
};

const STAGE_IDS = [
  'samarqand',
  'buxoro',
  'xiva',
  'shahrisabz',
  'termiz',
  'andijon',
  'namangan',
  'fargona',
  'nukus',
  'toshkent',
];

function tuneForContrast(baseHexOrOklch, bgHex, minRatio, direction) {
  const base = typeof baseHexOrOklch === 'string' ? oklch(baseHexOrOklch) : baseHexOrOklch;
  const current = { mode: 'oklch', l: base.l, c: base.c, h: base.h ?? 0 };
  for (let i = 0; i < 85; i += 1) {
    const candidateHex = formatHex(current);
    if (wcagContrast(candidateHex, bgHex) >= minRatio) {
      return candidateHex.toUpperCase();
    }
    current.l = Math.max(0.08, Math.min(0.95, current.l + direction * 0.014));
  }
  return formatHex(current).toUpperCase();
}

function deriveSurfaceScale() {
  const lightBase = oklch(ANCHORS.sirliOq);
  const lightRaised = '#FFFFFF';
  const lightInset = formatHex({
    ...lightBase,
    l: lightBase.l - 0.055,
    c: Math.min(0.04, lightBase.c * 1.45),
  }).toUpperCase();
  const inkMuted = tuneForContrast('#475776', ANCHORS.sirliOq, 6.2, -1);

  const darkBase = oklch(ANCHORS.siyoh);
  const darkDeep = formatHex({
    ...darkBase,
    l: Math.max(0.14, darkBase.l - 0.055),
    c: darkBase.c * 0.92,
  }).toUpperCase();
  const darkRaised = formatHex({
    ...darkBase,
    l: Math.min(0.32, darkBase.l + 0.065),
    c: darkBase.c * 0.96,
  }).toUpperCase();
  const chalkMuted = tuneForContrast('#B8CCF0', darkRaised, 5.4, 1);

  const kobaltDepth = formatHex({ ...oklch(ANCHORS.kobalt), l: oklch(ANCHORS.kobalt).l - 0.12 }).toUpperCase();
  const zarhalDepth = formatHex({ ...oklch(ANCHORS.zarhal), l: oklch(ANCHORS.zarhal).l - 0.20 }).toUpperCase();
  const feruzaDepth = formatHex({ ...oklch(ANCHORS.feruza), l: oklch(ANCHORS.feruza).l - 0.17 }).toUpperCase();
  const anorDepth = formatHex({ ...oklch(ANCHORS.anor), l: oklch(ANCHORS.anor).l - 0.14 }).toUpperCase();

  const okInkLight = tuneForContrast(ANCHORS.feruza, lightRaised, 5.0, -1);
  const warnInkLight = tuneForContrast(ANCHORS.zarhal, lightRaised, 4.8, -1);
  const dangerInkLight = tuneForContrast(ANCHORS.anor, lightRaised, 5.1, -1);
  const infoInkLight = tuneForContrast(ANCHORS.kobalt, lightRaised, 5.4, -1);

  const okInkDark = tuneForContrast(ANCHORS.feruza, darkRaised, 5.4, 1);
  const warnInkDark = tuneForContrast(ANCHORS.zarhal, darkRaised, 5.2, 1);
  const dangerInkDark = tuneForContrast(ANCHORS.anor, darkRaised, 5.2, 1);
  const infoInkDark = tuneForContrast('#7BB8FF', darkRaised, 5.4, 1);

  const stageTokens = STAGE_IDS.map((id, idx) => {
    const hue = (24 + idx * 32) % 360;
    const onLight = tuneForContrast({ mode: 'oklch', l: 0.50, c: 0.135, h: hue }, lightRaised, 4.8, -1);
    const onDark = tuneForContrast({ mode: 'oklch', l: 0.79, c: 0.135, h: hue }, darkRaised, 5.2, 1);
    return { id, onLight, onDark };
  });

  return {
    lightRaised,
    lightInset,
    inkMuted,
    darkDeep,
    darkRaised,
    chalkMuted,
    kobaltDepth,
    zarhalDepth,
    feruzaDepth,
    anorDepth,
    okInkLight,
    warnInkLight,
    dangerInkLight,
    infoInkLight,
    okInkDark,
    warnInkDark,
    dangerInkDark,
    infoInkDark,
    stageTokens,
  };
}

const s = deriveSurfaceScale();

const checks = [
  ['siyoh on sirli-oq', ANCHORS.siyoh, ANCHORS.sirliOq],
  ['ink-muted on sirli-oq', s.inkMuted, ANCHORS.sirliOq],
  ['kobalt on sirli-oq', ANCHORS.kobalt, ANCHORS.sirliOq],
  ['ok-ink on light-raised', s.okInkLight, s.lightRaised],
  ['warn-ink on light-raised', s.warnInkLight, s.lightRaised],
  ['danger-ink on light-raised', s.dangerInkLight, s.lightRaised],
  ['info-ink on light-raised', s.infoInkLight, s.lightRaised],
  ['chalk on siyoh', ANCHORS.chalk, ANCHORS.siyoh],
  ['chalk-muted on dark-raised', s.chalkMuted, s.darkRaised],
  ['ok-ink on dark-raised', s.okInkDark, s.darkRaised],
  ['warn-ink on dark-raised', s.warnInkDark, s.darkRaised],
  ['danger-ink on dark-raised', s.dangerInkDark, s.darkRaised],
  ['info-ink on dark-raised', s.infoInkDark, s.darkRaised],
  ...s.stageTokens.flatMap((st) => [
    [`stage-${st.id} on light`, st.onLight, s.lightRaised],
    [`stage-${st.id} on dark`, st.onDark, s.darkRaised],
  ]),
];

for (const [name, fg, bg] of checks) {
  const ratio = wcagContrast(fg, bg);
  if (ratio < 4.5) {
    throw new Error(`WCAG AA failure for ${name}: ${ratio.toFixed(2)}:1 (${fg} on ${bg})`);
  }
}
console.log(`WCAG AA PASS for all ${checks.length} token pairs (>= 4.5:1).`);

const stageVarsLight = s.stageTokens.map((st) => `    --stage-${st.id}: ${st.onLight};`).join('\n');
const stageVarsDark = s.stageTokens.map((st) => `    --stage-${st.id}: ${st.onDark};`).join('\n');

const css = `/* AUTO-GENERATED by scripts/generate-tokens.mjs (Culori OKLCH + WCAG AA) */
@layer tokens {
  :root {
    --c-paper: ${ANCHORS.sirliOq};
    --c-paper-elevated: ${s.lightRaised};
    --c-paper-inset: ${s.lightInset};
    --c-ink: ${ANCHORS.siyoh};
    --c-ink-muted: ${s.inkMuted};

    --c-blueprint: ${ANCHORS.siyoh};
    --c-blueprint-deep: ${s.darkDeep};
    --c-blueprint-raised: ${s.darkRaised};
    --c-cobalt: ${ANCHORS.kobalt};
    --c-cobalt-depth: ${s.kobaltDepth};
    --c-chalk: ${ANCHORS.chalk};
    --c-chalk-muted: ${s.chalkMuted};

    --c-saffron: ${ANCHORS.zarhal};
    --c-saffron-depth: ${s.zarhalDepth};
    --c-glaze: ${ANCHORS.feruza};
    --c-glaze-depth: ${s.feruzaDepth};
    --c-coral: ${ANCHORS.anor};
    --c-coral-depth: ${s.anorDepth};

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
    --dur-slow: 300ms;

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
    --line: oklch(22% 0.055 260 / 0.16);
    --line-strong: oklch(22% 0.055 260 / 0.34);
    --accent: var(--c-cobalt);
    --accent-depth: var(--c-cobalt-depth);
    --on-accent: #FFFFFF;
    --reward: var(--c-saffron);
    --reward-ink: ${s.warnInkLight};
    --ok: var(--c-glaze);
    --ok-ink: ${s.okInkLight};
    --warn: var(--c-coral);
    --warn-ink: ${s.dangerInkLight};
    --info-ink: ${s.infoInkLight};
${stageVarsLight}
    --sh-1: 0 2px 0 oklch(22% 0.055 260 / 0.10);
    --sh-2: 0 4px 10px -2px oklch(22% 0.055 260 / 0.11), 0 2px 0 oklch(22% 0.055 260 / 0.12);
    --sh-3: 0 12px 24px -8px oklch(22% 0.055 260 / 0.15), 0 3px 0 oklch(22% 0.055 260 / 0.14);
  }

  [data-surface="blueprint"] {
    --surface: var(--c-blueprint);
    --surface-raised: var(--c-blueprint-raised);
    --surface-inset: var(--c-blueprint-deep);
    --on-surface: var(--c-chalk);
    --on-surface-muted: var(--c-chalk-muted);
    --line: oklch(95% 0.018 254 / 0.22);
    --line-strong: oklch(95% 0.018 254 / 0.46);
    --accent: var(--c-saffron);
    --accent-depth: var(--c-saffron-depth);
    --on-accent: var(--c-ink);
    --reward: var(--c-saffron);
    --reward-ink: ${s.warnInkDark};
    --ok: var(--c-glaze);
    --ok-ink: ${s.okInkDark};
    --warn: var(--c-coral);
    --warn-ink: ${s.dangerInkDark};
    --info-ink: ${s.infoInkDark};
${stageVarsDark}
    --sh-1: 0 2px 0 oklch(12% 0.05 256 / 0.50);
    --sh-2: 0 6px 14px -4px oklch(12% 0.05 256 / 0.55), 0 2px 0 oklch(12% 0.05 256 / 0.55);
    --sh-3: 0 14px 28px -8px oklch(10% 0.05 256 / 0.60), 0 4px 0 oklch(10% 0.05 256 / 0.62);
  }
}
`;

fs.mkdirSync(path.resolve('src/styles'), { recursive: true });
fs.writeFileSync(path.resolve('src/styles/tokens.css'), css, 'utf8');
console.log('Generated src/styles/tokens.css');

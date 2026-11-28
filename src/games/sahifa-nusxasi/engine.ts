import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface DomRuleAssertion {
  label: string;
  check: (html: string, css: string) => boolean;
}

export interface WebPageLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  starterHtml: string;
  starterCss: string;
  referenceHtml: string;
  referenceCss: string;
  presetSnippets: Array<{ label: string; htmlPatch?: string; cssPatch?: string }>;
  assertions: DomRuleAssertion[];
  parEdits: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function hasTag(html: string, tag: string, innerMatch?: string): boolean {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = html.match(re);
  if (!m) return false;
  if (!innerMatch) return true;
  return norm(m[1] ?? '').includes(norm(innerMatch));
}

export function hasCssRule(css: string, selector: string, prop: string, valFragment: string): boolean {
  const cleanCss = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selEsc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const blockRe = new RegExp(`${selEsc}\\s*\\{([^}]*)\\}`, 'gi');
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(cleanCss)) !== null) {
    const body = norm(m[1] ?? '');
    const propRe = new RegExp(`${prop}\\s*:\\s*[^;]*${norm(valFragment).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
    if (propRe.test(body)) return true;
  }
  return false;
}

export function buildSafeSrcDoc(html: string, css: string): string {
  // Strip any script tags to guarantee pure declarative HTML/CSS inside isolated sandbox=""
  const safeHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const safeCss = css.replace(/<\/style/gi, '');
  return `<!doctype html><html lang="uz"><head><meta charset="utf-8"><style>body{margin:16px;font-family:sans-serif;background:#f6f3ea;color:#0f1e3a}${safeCss}</style></head><body>${safeHtml}</body></html>`;
}

export function evaluateWebPageLevel(
  level: WebPageLevel,
  html: string,
  css: string
): { passed: boolean; results: Array<{ label: string; ok: boolean }> } {
  const results = level.assertions.map((a) => ({
    label: a.label,
    ok: a.check(html, css),
  }));
  return {
    passed: results.every((r) => r.ok),
    results,
  };
}

export function generateSeededWebLevel(seed: string, order: number): WebPageLevel {
  const rng = createSeededRng(seed);
  const colors = [
    { name: 'Koʻk (#0b3566)', hex: '#0b3566' },
    { name: 'Firuz (#19b7a6)', hex: '#19b7a6' },
    { name: 'Zaʼfaron (#f5a800)', hex: '#f5a800' },
  ];
  const pick = colors[Math.floor(rng() * colors.length)]!;
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik veb-kartochka' : `Kartochka maketi #${order}`,
    tier: 'qiyin',
    starterHtml: '<div class="karta">\n  <h2>Guliston</h2>\n</div>',
    starterCss: '.karta {\n  padding: 16px;\n  border: 2px solid #0f1e3a;\n}',
    referenceHtml: '<div class="karta">\n  <h2>Guliston</h2>\n  <p>Veb ustaxonasi</p>\n  <button>Kirish</button>\n</div>',
    referenceCss: `.karta {\n  padding: 20px;\n  border: 2px solid #0f1e3a;\n  border-radius: 16px;\n  background: ${pick.hex};\n}`,
    presetSnippets: [
      { label: '+ <p> va <button>', htmlPatch: '<div class="karta">\n  <h2>Guliston</h2>\n  <p>Veb ustaxonasi</p>\n  <button>Kirish</button>\n</div>' },
      { label: `+ background: ${pick.hex}`, cssPatch: `.karta {\n  padding: 20px;\n  border: 2px solid #0f1e3a;\n  border-radius: 16px;\n  background: ${pick.hex};\n}` },
    ],
    assertions: [
      { label: '<h2> sarlavhasi mavjud', check: (h) => hasTag(h, 'h2') },
      { label: '<p> matni qoʻshilgan', check: (h) => hasTag(h, 'p') },
      { label: '<button> tugmasi mavjud', check: (h) => hasTag(h, 'button') },
      { label: `.karta fon rangi ${pick.name}`, check: (_, c) => hasCssRule(c, '.karta', 'background', pick.hex) },
    ],
    parEdits: 2,
    hints: [
      'HTML ichiga <p> va <button> teglarini qoʻshing.',
      `CSS dagi .karta blokiga background: ${pick.hex}; yozing.`,
      'Tez qoʻshish tugmalaridan ham foydalanishingiz mumkin.',
    ],
    isProcedural: true,
  };
}

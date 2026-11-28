/**
 * Uzbek orthography & slug utilities:
 * - ʻ (U+02BB) for oʻ and gʻ
 * - ʼ (U+02BC) for tutuq belgisi (e.g. taʼlim, maʼlumot, sunʼiy)
 */

export const UZBEK_OKINA = '\u02BB';
export const UZBEK_TUTUQ = '\u02BC';

const ALL_APOSTROPHES_RE = /[\u0027\u02BB\u02BC\u2018\u2019\u0060\u00B4]/g;
const FORBIDDEN_APOSTROPHES_RE = /[\u0027\u2018\u2019\u0060\u00B4]/g;

export function normalizeUzbekInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(ALL_APOSTROPHES_RE, "'")
    .replace(/\s+/g, ' ');
}

export function toSlug(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(ALL_APOSTROPHES_RE, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface ApostropheIssue {
  index: number;
  char: string;
  snippet: string;
}

export function findUzbekApostropheIssues(text: string): ApostropheIssue[] {
  const masked = text.replace(/`[^`]*`/g, (m) => ' '.repeat(m.length));
  const issues: ApostropheIssue[] = [];
  let match: RegExpExecArray | null;
  FORBIDDEN_APOSTROPHES_RE.lastIndex = 0;
  while ((match = FORBIDDEN_APOSTROPHES_RE.exec(masked)) !== null) {
    const start = Math.max(0, match.index - 12);
    const end = Math.min(text.length, match.index + 13);
    issues.push({
      index: match.index,
      char: match[0],
      snippet: text.slice(start, end),
    });
  }
  return issues;
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

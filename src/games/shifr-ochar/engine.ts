import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface CipherLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mode: 'decode' | 'encode';
  plainText: string;
  shift: number; // encryption shift 1..25
  clue: string;
  parMoves: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export function shiftChar(ch: string, delta: number): string {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) {
    const idx = ((code - 65 + delta) % 26 + 26) % 26;
    return String.fromCharCode(65 + idx);
  }
  if (code >= 97 && code <= 122) {
    const idx = ((code - 97 + delta) % 26 + 26) % 26;
    return String.fromCharCode(97 + idx);
  }
  return ch;
}

export function caesarTransform(text: string, shift: number): string {
  return text
    .split('')
    .map((c) => shiftChar(c, shift))
    .join('');
}

export function letterFrequencies(text: string): Array<{ letter: string; count: number }> {
  const map = new Map<string, number>();
  for (const ch of text.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') {
      map.set(ch, (map.get(ch) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([letter, count]) => ({ letter, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

export function checkCipherAnswer(level: CipherLevel, chosenShift: number): boolean {
  const norm = ((chosenShift % 26) + 26) % 26;
  return norm === level.shift;
}

export function gradeCipherRun(moves: number, parMoves: number): 1 | 2 | 3 {
  if (moves <= parMoves) return 3;
  if (moves <= parMoves + 5) return 2;
  return 1;
}

const DAILY_PHRASES = [
  'SAMARQAND ILM MARKAZI',
  'ALGORITM ANIQ REJA',
  'IKKILIK KOD VA BIT',
  'XAVFSIZ PAROL KALITI',
  'DASTUR TESTI YASHIL',
];

export function generateSeededCipherLevel(seed: string, order: number): CipherLevel {
  const rng = createSeededRng(seed);
  const phrase = DAILY_PHRASES[Math.floor(rng() * DAILY_PHRASES.length)]!;
  const shift = 2 + Math.floor(rng() * 22);
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik Sezar xabari' : `Shifrlangan xabar #${order}`,
    tier: 'qiyin',
    mode: 'decode',
    plainText: phrase,
    shift,
    clue: 'Eng koʻp uchragan harf odatda A, I yoki E boʻlishi mumkin.',
    parMoves: 5,
    hints: [
      'Chastota grafigida eng koʻp uchragan harfni A yoki I harfiga moslab koʻring.',
      '← / → tugmalari bilan siljish kalitini 1 qadamdan sinab boring.',
      `Bu xabardagi siljish kaliti ${shift}.`,
    ],
    isProcedural: true,
  };
}

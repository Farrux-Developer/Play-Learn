import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface BinarySearchLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  min: number;
  max: number;
  secret: number;
  parGuesses: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export interface GuessEntry {
  guess: number;
  verdict: 'kichik' | 'katta' | 'topildi';
  nextLow: number;
  nextHigh: number;
}

export function stepBinaryGuess(
  secret: number,
  guess: number,
  low: number,
  high: number
): GuessEntry {
  if (guess === secret) {
    return { guess, verdict: 'topildi', nextLow: secret, nextHigh: secret };
  }
  if (guess < secret) {
    return {
      guess,
      verdict: 'katta', // secret is larger than guess
      nextLow: Math.max(low, guess + 1),
      nextHigh: high,
    };
  }
  return {
    guess,
    verdict: 'kichik', // secret is smaller than guess
    nextLow: low,
    nextHigh: Math.min(high, guess - 1),
  };
}

export function optimalMid(low: number, high: number): number {
  return Math.floor((low + high) / 2);
}

export function solveByBinarySearch(level: BinarySearchLevel): number[] {
  let lo = level.min;
  let hi = level.max;
  const picks: number[] = [];
  for (let i = 0; i < 32; i += 1) {
    const mid = optimalMid(lo, hi);
    picks.push(mid);
    const step = stepBinaryGuess(level.secret, mid, lo, hi);
    if (step.verdict === 'topildi') break;
    lo = step.nextLow;
    hi = step.nextHigh;
  }
  return picks;
}

export function gradeBinarySearch(guessesUsed: number, parGuesses: number): 1 | 2 | 3 {
  if (guessesUsed <= parGuesses) return 3;
  if (guessesUsed <= parGuesses + 2) return 2;
  return 1;
}

export function generateSeededBinaryLevel(seed: string, order: number, maxRange: number): BinarySearchLevel {
  const rng = createSeededRng(seed);
  const secret = 1 + Math.floor(rng() * maxRange);
  const par = Math.ceil(Math.log2(maxRange + 1));
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik ikkilik qidiruv' : `Oraliq 1..${maxRange}`,
    tier: maxRange >= 500 ? 'qiyin' : 'orta',
    min: 1,
    max: maxRange,
    secret,
    parGuesses: par,
    hints: [
      'Har safar joriy oraliqning aniq oʻrtasini tanlang.',
      `1 dan ${maxRange} gacha eng koʻpi bilan ${par} ta savol yetadi.`,
      '"Oʻrtasini tanla (M)" tugmasi har doim maydonni teng yarmiga boʻladi.',
    ],
    isProcedural: true,
  };
}

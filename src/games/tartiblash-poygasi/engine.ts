import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface SortLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  initial: number[];
  parSwaps: number;
  bubbleSwaps: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export function isSortedAsc(arr: number[]): boolean {
  for (let i = 1; i < arr.length; i += 1) {
    if (arr[i]! < arr[i - 1]!) return false;
  }
  return true;
}

export function swapIndices(arr: number[], a: number, b: number): number[] {
  if (a === b || a < 0 || b < 0 || a >= arr.length || b >= arr.length) return [...arr];
  const next = [...arr];
  const tmp = next[a]!;
  next[a] = next[b]!;
  next[b] = tmp;
  return next;
}

/**
 * Exact minimum arbitrary swaps (selection-cycle decomposition) needed to sort an array.
 */
export function computeMinSwaps(arr: number[]): number {
  const indexed = arr.map((val, idx) => ({ val, idx })).sort((a, b) => a.val - b.val);
  const visited = new Array(arr.length).fill(false);
  let swaps = 0;

  for (let i = 0; i < arr.length; i += 1) {
    if (visited[i] || indexed[i]!.idx === i) continue;
    let cycleSize = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = true;
      j = indexed[j]!.idx;
      cycleSize += 1;
    }
    if (cycleSize > 1) swaps += cycleSize - 1;
  }
  return swaps;
}

/**
 * Counts adjacent swaps performed by Bubble Sort (inversions).
 */
export function computeBubbleSwaps(arr: number[]): number {
  let inv = 0;
  for (let i = 0; i < arr.length; i += 1) {
    for (let j = i + 1; j < arr.length; j += 1) {
      if (arr[i]! > arr[j]!) inv += 1;
    }
  }
  return inv;
}

export function gradeSortRun(swapsUsed: number, parSwaps: number): 1 | 2 | 3 {
  if (swapsUsed <= parSwaps) return 3;
  if (swapsUsed <= parSwaps + 2) return 2;
  return 1;
}

export function generateSeededSortLevel(seed: string, order: number, size = 7): SortLevel {
  const rng = createSeededRng(seed);
  const arr = Array.from({ length: size }, (_, i) => (i + 1) * 4);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  if (isSortedAsc(arr)) {
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1]!, arr[0]!];
  }
  const parSwaps = Math.max(1, computeMinSwaps(arr));
  return {
    id: order === 15 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 15 ? 'Kunlik tartiblash poygasi' : `Tartiblash sinovi #${order}`,
    tier: 'qiyin',
    initial: arr,
    parSwaps,
    bubbleSwaps: computeBubbleSwaps(arr),
    hints: [
      'Eng kichik qiymatni topib, toʻgʻridan-toʻgʻri birinchi boʻsh oʻringa almashtiring (Selection sort).',
      `Bu roʻyxatni eng kamida ${parSwaps} ta almashtirish bilan tartiblash mumkin.`,
      'Juft-juft sikllarni bitta almashtirish bilan hal qiling.',
    ],
    isProcedural: true,
  };
}

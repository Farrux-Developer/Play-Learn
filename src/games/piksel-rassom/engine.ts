import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type PixelEncodeMode = 'binary' | 'rle';

export interface PixelLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mode: PixelEncodeMode;
  targetRows: string[]; // 8 strings of length 8 ('0'/'1')
  parClicks: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export function encodeRowRle(row: string): string {
  const runs: string[] = [];
  let cur = row[0] ?? '0';
  let count = 0;
  for (const ch of row) {
    if (ch === cur) {
      count += 1;
    } else {
      runs.push(`${count}${cur === '1' ? 'B' : 'O'}`);
      cur = ch;
      count = 1;
    }
  }
  runs.push(`${count}${cur === '1' ? 'B' : 'O'}`);
  return runs.join(' ');
}

export function countTargetOnes(rows: readonly string[]): number {
  return rows.reduce(
    (sum, r) => sum + r.split('').filter((c) => c === '1').length,
    0
  );
}

export function isPixelGridMatch(grid: boolean[][], targetRows: readonly string[]): boolean {
  for (let y = 0; y < 8; y += 1) {
    const row = targetRows[y] ?? '00000000';
    for (let x = 0; x < 8; x += 1) {
      const expected = row[x] === '1';
      if (Boolean(grid[y]?.[x]) !== expected) return false;
    }
  }
  return true;
}

export function createEmptyGrid(): boolean[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(false));
}

export function gradePixelRun(clicks: number, targetRows: readonly string[]): 1 | 2 | 3 {
  const min = Math.max(1, countTargetOnes(targetRows));
  if (clicks <= min + 2) return 3;
  if (clicks <= min + 8) return 2;
  return 1;
}

export function generateSeededPixelLevel(seed: string, order: number): PixelLevel {
  const rng = createSeededRng(seed);
  // Generate clean horizontally symmetric 8x8 pixel emblem
  const rows: string[] = [];
  for (let y = 0; y < 8; y += 1) {
    const half: string[] = [];
    for (let x = 0; x < 4; x += 1) {
      half.push(rng() < 0.45 ? '1' : '0');
    }
    const full = half.join('') + [...half].reverse().join('');
    rows.push(full);
  }
  // Ensure at least 4 lit pixels
  if (countTargetOnes(rows) < 4) {
    rows[3] = '00111100';
    rows[4] = '00111100';
  }
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik piksel gerbi' : `Simmetrik naqsh #${order}`,
    tier: 'qiyin',
    mode: 'rle',
    targetRows: rows,
    parClicks: countTargetOnes(rows),
    hints: [
      'O = oq (boʻsh), B = boʻyalgan katak (masalan: 2O 4B 2O = 2 boʻsh, 4 rangli, 2 boʻsh).',
      'Har bir qator jami 8 ta katakdan iborat.',
      'Qator boshidan chapdan oʻngga sanab boʻyang.',
    ],
    isProcedural: true,
  };
}

import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type BitGoalMode = 'decimal' | 'ascii' | 'hex';

export interface BitLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mode: BitGoalMode;
  targetByte: number; // 0..255
  displayPrompt: string;
  parMoves: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

export function bitsToNumber(bits: readonly boolean[]): number {
  let sum = 0;
  for (let i = 0; i < 8; i += 1) {
    if (bits[i]) sum += BIT_WEIGHTS[i]!;
  }
  return sum;
}

export function numberToBits(n: number): boolean[] {
  const safe = Math.max(0, Math.min(255, Math.floor(n)));
  return BIT_WEIGHTS.map((w) => (safe & w) !== 0);
}

export function numberToHexByte(n: number): string {
  return Math.max(0, Math.min(255, n)).toString(16).toUpperCase().padStart(2, '0');
}

export function popcount(n: number): number {
  return numberToBits(n).filter(Boolean).length;
}

export function gradeBitRun(togglesUsed: number, targetByte: number): 1 | 2 | 3 {
  const optimal = Math.max(1, popcount(targetByte));
  if (togglesUsed <= optimal) return 3;
  if (togglesUsed <= optimal + 3) return 2;
  return 1;
}

export function generateSeededBitLevel(seed: string, order: number): BitLevel {
  const rng = createSeededRng(seed);
  const target = 19 + Math.floor(rng() * 225);
  const mode: BitGoalMode = order % 3 === 0 ? 'hex' : 'decimal';
  return {
    id: order === 15 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 15 ? 'Kunlik 8-bit kod' : `Bayt topshirigʻi #${order}`,
    tier: 'qiyin',
    mode,
    targetByte: target,
    displayPrompt:
      mode === 'hex'
        ? `HEX qiymati: 0x${numberToHexByte(target)}`
        : `Oʻnlik son: ${target}`,
    parMoves: Math.max(1, popcount(target)),
    hints: [
      'Eng katta bitlardan (128, 64, 32...) boshlab ayirib boring.',
      `Bu bayt uchun ${popcount(target)} ta lampa yonishi kerak.`,
      `Ikkilik yozuvi: ${numberToBits(target).map((b) => (b ? '1' : '0')).join('')}.`,
    ],
    isProcedural: true,
  };
}

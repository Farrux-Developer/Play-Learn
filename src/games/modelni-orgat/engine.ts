import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type ClassLabel = 'A' | 'B';

export interface DataPoint {
  x: number; // 0..10
  y: number; // 0..10
  label: ClassLabel;
}

export interface KnnLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  xLabel: string;
  yLabel: string;
  labelA: string;
  labelB: string;
  initialPoints: DataPoint[];
  testPoints: DataPoint[];
  k: number;
  minAccuracyPct: number;
  biasNote: string;
  parPoints: number;
  hints: [string, string, string];
  referenceAdditions: DataPoint[];
  isProcedural?: boolean;
}

export function classifyKnn(
  x: number,
  y: number,
  train: readonly DataPoint[],
  k = 3
): ClassLabel {
  if (train.length === 0) return 'A';
  const sorted = [...train]
    .map((pt) => ({
      label: pt.label,
      dist2: (pt.x - x) * (pt.x - x) + (pt.y - y) * (pt.y - y),
    }))
    .sort((a, b) => a.dist2 - b.dist2)
    .slice(0, Math.min(k, train.length));

  let votesA = 0;
  let votesB = 0;
  for (const s of sorted) {
    if (s.label === 'A') votesA += 1;
    else votesB += 1;
  }
  return votesA >= votesB ? 'A' : 'B';
}

export function evaluateKnnModel(
  level: KnnLevel,
  addedPoints: readonly DataPoint[]
): { accuracyPct: number; correct: number; total: number; countA: number; countB: number; balanced: boolean; solved: boolean } {
  const train = [...level.initialPoints, ...addedPoints];
  let correct = 0;
  for (const testPt of level.testPoints) {
    if (classifyKnn(testPt.x, testPt.y, train, level.k) === testPt.label) {
      correct += 1;
    }
  }
  const countA = train.filter((p) => p.label === 'A').length;
  const countB = train.filter((p) => p.label === 'B').length;
  const balanced = countA >= 2 && countB >= 2 && Math.abs(countA - countB) <= Math.max(3, Math.ceil(train.length * 0.5));
  const accuracyPct = Math.round((correct / level.testPoints.length) * 100);
  const solved = addedPoints.length >= 1 && accuracyPct >= level.minAccuracyPct && balanced;
  return { accuracyPct, correct, total: level.testPoints.length, countA, countB, balanced, solved };
}

export function generateSeededKnnLevel(seed: string, order: number): KnnLevel {
  const rng = createSeededRng(seed);
  const splitX = 4 + Math.floor(rng() * 3); // 4..6
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik k-NN tasniflovchi' : `Model oʻqitish #${order}`,
    tier: 'qiyin',
    xLabel: 'Tezlik',
    yLabel: 'Hajm',
    labelA: 'Kichik paket',
    labelB: 'Katta oqim',
    initialPoints: [
      { x: Math.max(1, splitX - 2), y: 2, label: 'A' },
      { x: Math.max(1, splitX - 2), y: 8, label: 'A' },
    ],
    testPoints: [
      { x: Math.max(1, splitX - 3), y: 4, label: 'A' },
      { x: Math.max(1, splitX - 1), y: 6, label: 'A' },
      { x: Math.min(9, splitX + 2), y: 3, label: 'B' },
      { x: Math.min(9, splitX + 3), y: 7, label: 'B' },
    ],
    k: 3,
    minAccuracyPct: 100,
    biasNote: 'Hozir faqat A sinfi bor — agar B namunalari qoʻshilmasa, model hamma narsani A deb xato topadi!',
    parPoints: 3,
    hints: [
      'Oʻng tomonda (X > ' + splitX + ') B sinfi namunalarini joylang.',
      'Har ikki sinfdan kamida 2 tadan muvozanatli namuna bering.',
      `Masalan: (${Math.min(9, splitX + 2)}, 3) va (${Math.min(9, splitX + 3)}, 7) nuqtalariga B qoʻying.`,
    ],
    referenceAdditions: [
      { x: Math.min(9, splitX + 2), y: 3, label: 'B' },
      { x: Math.min(9, splitX + 3), y: 7, label: 'B' },
    ],
    isProcedural: true,
  };
}

import { traceAlgo } from '@/engine/algo';
import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface ParsonsLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  scrambledLines: string[];
  expectedOutput: string[];
  parMoves: number;
  hints: [string, string, string];
  referenceLines: string[];
  isProcedural?: boolean;
}

export function runParsonsLines(
  level: ParsonsLevel,
  lines: readonly string[]
): { solved: boolean; output: string[]; error?: string } {
  const code = lines.join('\n');
  const trace = traceAlgo(code, { maxSteps: 120 });
  if (!trace.ok) {
    return { solved: false, output: trace.output, error: trace.error };
  }
  const match =
    trace.output.length === level.expectedOutput.length &&
    trace.output.every((v, i) => v === level.expectedOutput[i]);

  return {
    solved: match,
    output: trace.output,
    error: match
      ? undefined
      : `Kutilgan chiqish [${level.expectedOutput.join(', ')}], hozir esa [${trace.output.join(', ')}].`,
  };
}

export function scrambleWithSeed(lines: readonly string[], seed: string): string[] {
  const rng = createSeededRng(seed);
  const copy = [...lines];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  if (copy.every((l, idx) => l === lines[idx]) && copy.length >= 2) {
    [copy[0], copy[1]] = [copy[1]!, copy[0]!];
  }
  return copy;
}

export function generateSeededParsonsLevel(seed: string, order: number): ParsonsLevel {
  const rng = createSeededRng(seed);
  const a = 2 + Math.floor(rng() * 7);
  const b = 3 + Math.floor(rng() * 6);
  const referenceLines = [
    `a = ${a}`,
    `b = ${b}`,
    `yigindi = a + b`,
    `natija = yigindi * 2`,
    `chopEt(natija)`,
  ];
  const expected = String((a + b) * 2);
  return {
    id: order === 15 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 15 ? 'Kunlik kod yigʻish' : `Tuzilgan kod #${order}`,
    tier: 'qiyin',
    scrambledLines: scrambleWithSeed(referenceLines, `${seed}-scr`),
    expectedOutput: [expected],
    parMoves: 5,
    hints: [
      'Avval oʻzgaruvchilarga qiymat bering (a va b).',
      'Keyin yigindi va natijani hisoblang.',
      'Oxirida chopEt(natija) keladi.',
    ],
    referenceLines,
    isProcedural: true,
  };
}

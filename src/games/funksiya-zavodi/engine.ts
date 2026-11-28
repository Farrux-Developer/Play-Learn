import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type PipeFnId = 'add1' | 'add3' | 'sub2' | 'mul2' | 'mul3' | 'sq' | 'half';

export interface PipeFnSpec {
  id: PipeFnId;
  label: string;
  formula: string;
  apply: (x: number) => number;
}

export const PIPE_FNS: Record<PipeFnId, PipeFnSpec> = {
  add1: { id: 'add1', label: 'qosh1(x)', formula: 'x + 1', apply: (x) => x + 1 },
  add3: { id: 'add3', label: 'qosh3(x)', formula: 'x + 3', apply: (x) => x + 3 },
  sub2: { id: 'sub2', label: 'ayir2(x)', formula: 'x - 2', apply: (x) => x - 2 },
  mul2: { id: 'mul2', label: 'ikkiBarobar(x)', formula: 'x * 2', apply: (x) => x * 2 },
  mul3: { id: 'mul3', label: 'uchBarobar(x)', formula: 'x * 3', apply: (x) => x * 3 },
  sq: { id: 'sq', label: 'kvadrat(x)', formula: 'x * x', apply: (x) => x * x },
  half: { id: 'half', label: 'yarim(x)', formula: 'Math.floor(x / 2)', apply: (x) => Math.floor(x / 2) },
};

export interface FunctionLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  availableFns: PipeFnId[];
  inputs: number[];
  expectedOutputs: number[];
  parSlots: number;
  hints: [string, string, string];
  referencePipeline: PipeFnId[];
  isProcedural?: boolean;
}

export function evaluatePipeline(
  pipeline: readonly PipeFnId[],
  inputs: readonly number[]
): number[] {
  return inputs.map((val) => {
    let cur = val;
    for (const fnId of pipeline) {
      cur = PIPE_FNS[fnId].apply(cur);
    }
    return cur;
  });
}

export function checkFunctionLevel(
  level: FunctionLevel,
  pipeline: readonly PipeFnId[]
): { solved: boolean; actual: number[]; stars: 1 | 2 | 3 } {
  const actual = evaluatePipeline(pipeline, level.inputs);
  const solved =
    pipeline.length > 0 &&
    actual.length === level.expectedOutputs.length &&
    actual.every((v, i) => v === level.expectedOutputs[i]);
  const stars: 1 | 2 | 3 = solved
    ? pipeline.length <= level.parSlots
      ? 3
      : pipeline.length <= level.parSlots + 1
        ? 2
        : 1
    : 1;
  return { solved, actual, stars };
}

export function generateSeededFunctionLevel(seed: string, order: number): FunctionLevel {
  const rng = createSeededRng(seed);
  const pool: PipeFnId[] = ['add1', 'add3', 'mul2', 'sub2', 'mul3'];
  const f1 = pool[Math.floor(rng() * pool.length)]!;
  const f2 = pool[Math.floor(rng() * pool.length)]!;
  const f3 = pool[Math.floor(rng() * 3)]!;
  const ref: PipeFnId[] = [f1, f2, f3];
  const inputs = [1, 3, 5];
  const expectedOutputs = evaluatePipeline(ref, inputs);

  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik funksiya konveyeri' : `Zavod zanjiri #${order}`,
    tier: 'qiyin',
    availableFns: pool,
    inputs,
    expectedOutputs,
    parSlots: 3,
    hints: [
      'Funksiyalar chapdan oʻngga tartibda ishlaydi: tartib muhim!',
      `1-bosqichda ${PIPE_FNS[f1].label} ni sinab koʻring.`,
      `Toʻliq zanjir: ${ref.map((r) => PIPE_FNS[r].label).join(' → ')}.`,
    ],
    referencePipeline: ref,
    isProcedural: true,
  };
}

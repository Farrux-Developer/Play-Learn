import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type GateKind = 'VA' | 'YOKI' | 'EMAS' | 'BUF';

export interface GateNodeSpec {
  id: string;
  label: string;
  lockedKind?: GateKind;
  allowedKinds: GateKind[];
  in1: string;
  in2?: string;
}

export interface LogicLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  inputs: string[];
  gates: GateNodeSpec[];
  outputIds: string[];
  outputLabels: string[];
  targetFn: (inp: Record<string, boolean>) => boolean[];
  parMoves: number;
  hints: [string, string, string];
  referenceKinds: Record<string, GateKind>;
  isProcedural?: boolean;
}

export interface TruthRowResult {
  inputs: Record<string, boolean>;
  actual: boolean[];
  expected: boolean[];
  ok: boolean;
}

export interface LogicEvalResult {
  solved: boolean;
  rows: TruthRowResult[];
  passedCount: number;
  totalCount: number;
  stars: 1 | 2 | 3;
}

export function evalGate(kind: GateKind, a: boolean, b = false): boolean {
  if (kind === 'VA') return a && b;
  if (kind === 'YOKI') return a || b;
  if (kind === 'EMAS') return !a;
  return a;
}

export function evaluateCircuitSignals(
  level: LogicLevel,
  chosenKinds: Record<string, GateKind>,
  inp: Record<string, boolean>
): Record<string, boolean> {
  const signals: Record<string, boolean> = { ...inp };
  for (const gate of level.gates) {
    const kind = gate.lockedKind ?? chosenKinds[gate.id] ?? gate.allowedKinds[0] ?? 'VA';
    const v1 = Boolean(signals[gate.in1]);
    const v2 = gate.in2 ? Boolean(signals[gate.in2]) : false;
    signals[gate.id] = evalGate(kind, v1, v2);
  }
  return signals;
}

export function verifyLogicLevel(
  level: LogicLevel,
  chosenKinds: Record<string, GateKind>,
  movesUsed: number
): LogicEvalResult {
  const n = level.inputs.length;
  const total = 1 << n;
  const rows: TruthRowResult[] = [];
  let passedCount = 0;

  for (let mask = 0; mask < total; mask += 1) {
    const inp: Record<string, boolean> = {};
    for (let i = 0; i < n; i += 1) {
      inp[level.inputs[i]!] = Boolean((mask >> (n - 1 - i)) & 1);
    }
    const signals = evaluateCircuitSignals(level, chosenKinds, inp);
    const actual = level.outputIds.map((id) => Boolean(signals[id]));
    const expected = level.targetFn(inp);
    const ok = actual.length === expected.length && actual.every((v, idx) => v === expected[idx]);
    if (ok) passedCount += 1;
    rows.push({ inputs: inp, actual, expected, ok });
  }

  const solved = passedCount === total;
  const stars: 1 | 2 | 3 = solved
    ? movesUsed <= level.parMoves
      ? 3
      : movesUsed <= level.parMoves + 3
        ? 2
        : 1
    : 1;

  return { solved, rows, passedCount, totalCount: total, stars };
}

export function generateSeededLogicLevel(seed: string, order: number): LogicLevel {
  const rng = createSeededRng(seed);
  const k1: GateKind = rng() < 0.5 ? 'VA' : 'YOKI';
  const k2: GateKind = rng() < 0.5 ? 'VA' : 'YOKI';
  const invertOut = rng() < 0.5;
  const g3Kind: GateKind = invertOut ? 'EMAS' : 'BUF';

  return {
    id: order === 15 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 15 ? 'Kunlik mantiqiy sxema' : `Tuzilgan sxema #${order}`,
    tier: 'qiyin',
    inputs: ['A', 'B', 'C'],
    gates: [
      { id: 'G1', label: '1-darvoza', allowedKinds: ['VA', 'YOKI'], in1: 'A', in2: 'B' },
      { id: 'G2', label: '2-darvoza', allowedKinds: ['VA', 'YOKI'], in1: 'G1', in2: 'C' },
      { id: 'G3', label: '3-darvoza', allowedKinds: ['EMAS', 'BUF'], in1: 'G2' },
    ],
    outputIds: ['G3'],
    outputLabels: ['Chiroq'],
    targetFn: (i) => {
      const v1 = evalGate(k1, Boolean(i.A), Boolean(i.B));
      const v2 = evalGate(k2, v1, Boolean(i.C));
      return [evalGate(g3Kind, v2)];
    },
    parMoves: 3,
    hints: [
      'A va B signallarini birlashtiradigan 1-darvozadan boshlang.',
      `1-darvoza "${k1}" va 2-darvoza "${k2}" boʻlishi kerak.`,
      `Toʻliq yechim: G1=${k1}, G2=${k2}, G3=${g3Kind}.`,
    ],
    referenceKinds: { G1: k1, G2: k2, G3: g3Kind },
    isProcedural: true,
  };
}

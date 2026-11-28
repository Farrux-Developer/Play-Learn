import { traceAlgo, type AlgoValue } from '@/engine/algo';
import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface BugTestCase {
  label: string;
  inputs: Record<string, AlgoValue>;
  expectedOutput: string[];
}

export interface BugLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  buggyCode: string;
  patchOptions: Array<{ id: string; label: string; patchedCode: string }>;
  tests: BugTestCase[];
  parAttempts: number;
  hints: [string, string, string];
  referencePatchId: string;
  isProcedural?: boolean;
}

export interface BugTestResult {
  label: string;
  passed: boolean;
  actual: string[];
  expected: string[];
  error?: string;
}

export function runBugHunterTests(
  level: BugLevel,
  candidateCode: string
): { allPassed: boolean; results: BugTestResult[] } {
  const results: BugTestResult[] = [];
  for (const tc of level.tests) {
    const tr = traceAlgo(candidateCode, { maxSteps: 140, initialVars: tc.inputs });
    const passed =
      tr.ok &&
      tr.output.length === tc.expectedOutput.length &&
      tr.output.every((v, idx) => v === tc.expectedOutput[idx]);
    results.push({
      label: tc.label,
      passed,
      actual: tr.output,
      expected: tc.expectedOutput,
      error: tr.ok ? undefined : tr.error,
    });
  }
  return {
    allPassed: results.every((r) => r.passed),
    results,
  };
}

export function generateSeededBugLevel(seed: string, order: number): BugLevel {
  const rng = createSeededRng(seed);
  const factor = 2 + Math.floor(rng() * 4);
  const buggyCode = `natija = x + ${factor}\nchopEt(natija)`;
  const fixedCode = `natija = x * ${factor}\nchopEt(natija)`;
  return {
    id: order === 15 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 15 ? 'Kunlik xatoni tuzatish' : `Test sinovi #${order}`,
    tier: 'qiyin',
    buggyCode,
    patchOptions: [
      { id: 'p1', label: `natija = x + ${factor}`, patchedCode: buggyCode },
      { id: 'p2', label: `natija = x * ${factor}`, patchedCode: fixedCode },
      { id: 'p3', label: `natija = x - ${factor}`, patchedCode: `natija = x - ${factor}\nchopEt(natija)` },
    ],
    tests: [
      { label: `x = 3 -> ${3 * factor}`, inputs: { x: 3 }, expectedOutput: [String(3 * factor)] },
      { label: `x = 5 -> ${5 * factor}`, inputs: { x: 5 }, expectedOutput: [String(5 * factor)] },
    ],
    parAttempts: 1,
    hints: [
      `Testlar x ni ${factor} ga koʻpaytirishni kutmoqda.`,
      'Qoʻshish (+) oʻrniga koʻpaytirish (*) operatori kerak.',
      `natija = x * ${factor} qatorini tanlang.`,
    ],
    referencePatchId: 'p2',
    isProcedural: true,
  };
}

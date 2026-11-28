import { traceAlgo } from '@/engine/algo';
import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type ParcelBin = 'A' | 'B' | 'Rad';

export interface ConveyorParcel {
  id: string;
  yuk: number; // weight kg
  tur: 'meva' | 'kitob' | 'shisha';
  butun: boolean; // intact or damaged
  expectedBin: ParcelBin;
}

export interface ConveyorLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  parcels: ConveyorParcel[];
  prompt: string;
  presetTemplates: Array<{ label: string; code: string }>;
  parLines: number;
  hints: [string, string, string];
  referenceCode: string;
  isProcedural?: boolean;
}

export interface ConveyorStepSnapshot {
  stepIndex: number;
  parcel: ConveyorParcel;
  routedBin: ParcelBin;
  correct: boolean;
}

export interface ConveyorRunResult {
  solved: boolean;
  error?: string;
  snapshots: ConveyorStepSnapshot[];
  correctCount: number;
  totalCount: number;
  lineCount: number;
  stars: 1 | 2 | 3;
}

export function runConveyorProgram(level: ConveyorLevel, ruleCode: string): ConveyorRunResult {
  const snapshots: ConveyorStepSnapshot[] = [];
  let correctCount = 0;

  for (let i = 0; i < level.parcels.length; i += 1) {
    const parcel = level.parcels[i]!;
    let chosenBin: ParcelBin | null = null;

    const trace = traceAlgo(ruleCode, {
      maxSteps: 60,
      initialVars: {
        yuk: parcel.yuk,
        tur: parcel.tur,
        butun: parcel.butun,
        indeks: i + 1,
      },
      envFunctions: {
        yubor: (args) => {
          const target = String(args[0] ?? '');
          if (target === 'A' || target === 'B' || target === 'Rad') {
            chosenBin = target;
          }
          return target;
        },
      },
    });

    if (!trace.ok) {
      return {
        solved: false,
        error: trace.error,
        snapshots,
        correctCount,
        totalCount: level.parcels.length,
        lineCount: ruleCode.split('\n').filter((l) => l.trim().length > 0).length,
        stars: 1,
      };
    }

    const routed: ParcelBin = chosenBin ?? 'Rad';
    const isCorrect = routed === parcel.expectedBin && chosenBin !== null;
    if (isCorrect) correctCount += 1;

    snapshots.push({
      stepIndex: i,
      parcel,
      routedBin: routed,
      correct: isCorrect,
    });
  }

  const solved = correctCount === level.parcels.length;
  const lineCount = ruleCode.split('\n').filter((l) => l.trim() && l.trim() !== '}').length;
  let stars: 1 | 2 | 3 = 1;
  if (solved) {
    stars = lineCount <= level.parLines ? 3 : lineCount <= level.parLines + 2 ? 2 : 1;
  }

  return {
    solved,
    error: solved ? undefined : `${level.parcels.length} qutidan ${correctCount} tasi toʻgʻri qatorga tushdi.`,
    snapshots,
    correctCount,
    totalCount: level.parcels.length,
    lineCount,
    stars,
  };
}

export function generateSeededConveyorLevel(seed: string, orderNumber: number): ConveyorLevel {
  const rng = createSeededRng(seed);
  const threshold = 4 + Math.floor(rng() * 5); // 4..8 kg
  const turs: Array<'meva' | 'kitob' | 'shisha'> = ['meva', 'kitob', 'shisha'];
  const parcels: ConveyorParcel[] = Array.from({ length: 6 }, (_, idx) => {
    const yuk = 1 + Math.floor(rng() * 10);
    const tur = turs[Math.floor(rng() * turs.length)]!;
    const butun = rng() > 0.25;
    const expectedBin: ParcelBin = !butun ? 'Rad' : yuk >= threshold ? 'A' : 'B';
    return {
      id: `p-${idx + 1}`,
      yuk,
      tur,
      butun,
      expectedBin,
    };
  });

  const referenceCode = `agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  agar (yuk >= ${threshold}) {\n    yubor("A")\n  } aks holda {\n    yubor("B")\n  }\n}`;

  return {
    id: `gen-${orderNumber}`,
    order: orderNumber,
    title: `Tasodifiy smena #${orderNumber}`,
    tier: 'qiyin',
    parcels,
    prompt: `Buzuq qutini (emas(butun)) "Rad" ga, butun va yuk >= ${threshold} boʻlsa "A" ga, aks holda "B" ga yuboring.`,
    presetTemplates: [
      { label: 'Buzuqni rad etish', code: 'agar (emas(butun)) {\n  yubor("Rad")\n} aks holda {\n  yubor("A")\n}' },
      { label: `Ogʻirlik >= ${threshold}`, code: referenceCode },
    ],
    parLines: 7,
    isProcedural: true,
    hints: [
      'Avval butun == yolgon (emas(butun)) qutilarni "Rad" qatoriga ajrating.',
      `Butun qutilar uchun yuk >= ${threshold} shartini tekshiring.`,
      referenceCode,
    ],
    referenceCode,
  };
}

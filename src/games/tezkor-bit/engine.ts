import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface RapidQuestion {
  id: string;
  topic: string;
  prompt: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface TezkorBitLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  topicLabel: string;
  targetCorrect: number;
  questions: RapidQuestion[];
  hints: [string, string, string];
}

export function isRapidGoalMet(correctCount: number, targetCorrect: number): boolean {
  return correctCount >= targetCorrect;
}

export function generateSeededRapidLevel(seed: string, order: number): TezkorBitLevel {
  const rng = createSeededRng(seed);
  const bank: RapidQuestion[] = [];
  for (let i = 0; i < 4; i += 1) {
    const val = 5 + Math.floor(rng() * 25);
    const bin = val.toString(2).padStart(5, '0');
    const wrong1 = (val + 2).toString(2).padStart(5, '0');
    const wrong2 = (val ^ 1).toString(2).padStart(5, '0');
    const wrong3 = (val + 4).toString(2).padStart(5, '0');
    bank.push({
      id: `q-${order}-${i}`,
      topic: 'Ikkilik sanoq',
      prompt: `${val} oʻnlik sonining 5-bitli ikkilik koʻrinishi qaysi?`,
      options: [bin, wrong1, wrong2, wrong3].sort(() => rng() - 0.5),
      correctIdx: 0, // recalculated below
      explanation: `${val} = ${bin}₂`,
    });
    const last = bank[bank.length - 1]!;
    last.correctIdx = last.options.indexOf(bin);
  }
  return {
    id: order === 12 ? 'kunlik' : `bit-proc-${order}`,
    order,
    title: order === 12 ? 'Kunlik mantiq mashqi' : `Aralash takrorlash #${order}`,
    tier: 'orta',
    topicLabel: 'Ikkilik sonlar va asosiy tushunchalar',
    targetCorrect: 3,
    questions: bank,
    hints: [
      'Ikki darajalari: 16, 8, 4, 2, 1.',
      'Shoshilmasdan har bir bit ogʻirligini hisoblab chiqing.',
      'Toq sonlarning oxirgi biti har doim 1 boʻladi.',
    ],
  };
}

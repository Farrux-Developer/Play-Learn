import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type PartCategory = 'cpu' | 'ram' | 'storage' | 'psu';

export interface PcPart {
  id: string;
  category: PartCategory;
  name: string;
  price: number; // million UZS or thousand units (e.g. 100 = 100 sh.b.)
  socket?: 'S1' | 'S2';
  memType?: 'DDR4' | 'DDR5';
  powerDrawW: number;
  wattCapacity?: number;
  perfScore: number;
  ramGb?: number;
  storageGb?: number;
  isSsd?: boolean;
}

export interface PcBuildGoal {
  boardSocket: 'S1' | 'S2';
  boardMem: 'DDR4' | 'DDR5';
  budget: number;
  minPerf: number;
  minRamGb: number;
  minStorageGb: number;
  requireSsd?: boolean;
}

export interface PcLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  scenario: string;
  goal: PcBuildGoal;
  parMoves: number;
  hints: [string, string, string];
  referenceBuild: Record<PartCategory, string>;
  isProcedural?: boolean;
}

export const PC_PARTS: PcPart[] = [
  { id: 'cpu-base', category: 'cpu', name: 'Protsessor i3 (S1, DDR4, 65W)', price: 120, socket: 'S1', memType: 'DDR4', powerDrawW: 65, perfScore: 45 },
  { id: 'cpu-mid', category: 'cpu', name: 'Protsessor i5 (S1, DDR4, 95W)', price: 190, socket: 'S1', memType: 'DDR4', powerDrawW: 95, perfScore: 75 },
  { id: 'cpu-pro', category: 'cpu', name: 'Protsessor R7 (S2, DDR5, 125W)', price: 280, socket: 'S2', memType: 'DDR5', powerDrawW: 125, perfScore: 98 },

  { id: 'ram-8-d4', category: 'ram', name: '8 GB DDR4 xotira', price: 35, memType: 'DDR4', powerDrawW: 10, perfScore: 10, ramGb: 8 },
  { id: 'ram-16-d4', category: 'ram', name: '16 GB DDR4 xotira', price: 65, memType: 'DDR4', powerDrawW: 12, perfScore: 20, ramGb: 16 },
  { id: 'ram-16-d5', category: 'ram', name: '16 GB DDR5 xotira', price: 90, memType: 'DDR5', powerDrawW: 15, perfScore: 26, ramGb: 16 },
  { id: 'ram-32-d5', category: 'ram', name: '32 GB DDR5 xotira', price: 150, memType: 'DDR5', powerDrawW: 18, perfScore: 34, ramGb: 32 },

  { id: 'ssd-256', category: 'storage', name: '256 GB SSD tezkor disk', price: 40, powerDrawW: 10, perfScore: 15, storageGb: 256, isSsd: true },
  { id: 'ssd-512', category: 'storage', name: '512 GB SSD NVMe', price: 75, powerDrawW: 12, perfScore: 22, storageGb: 512, isSsd: true },
  { id: 'hdd-1000', category: 'storage', name: '1000 GB HDD oddiy disk', price: 50, powerDrawW: 20, perfScore: 8, storageGb: 1000, isSsd: false },

  { id: 'psu-300', category: 'psu', name: '300W Quvvat bloki', price: 35, powerDrawW: 0, wattCapacity: 300, perfScore: 0 },
  { id: 'psu-500', category: 'psu', name: '500W Quvvat bloki', price: 60, powerDrawW: 0, wattCapacity: 500, perfScore: 0 },
];

export const PART_BY_ID = new Map(PC_PARTS.map((p) => [p.id, p]));

export interface PcValidationResult {
  valid: boolean;
  totalPrice: number;
  totalWatts: number;
  psuWatts: number;
  perfScore: number;
  ramGb: number;
  storageGb: number;
  errors: string[];
}

export function validatePcBuild(
  goal: PcBuildGoal,
  selected: Partial<Record<PartCategory, string>>
): PcValidationResult {
  const cpu = selected.cpu ? PART_BY_ID.get(selected.cpu) : undefined;
  const ram = selected.ram ? PART_BY_ID.get(selected.ram) : undefined;
  const storage = selected.storage ? PART_BY_ID.get(selected.storage) : undefined;
  const psu = selected.psu ? PART_BY_ID.get(selected.psu) : undefined;

  const errors: string[] = [];
  if (!cpu || !ram || !storage || !psu) {
    errors.push('Barcha 4 ta uyani toʻldiring.');
  }

  const totalPrice = (cpu?.price ?? 0) + (ram?.price ?? 0) + (storage?.price ?? 0) + (psu?.price ?? 0);
  const totalWatts = (cpu?.powerDrawW ?? 0) + (ram?.powerDrawW ?? 0) + (storage?.powerDrawW ?? 0) + 180; // base board/GPU draw
  const psuWatts = psu?.wattCapacity ?? 0;
  const perfScore = (cpu?.perfScore ?? 0) + (ram?.perfScore ?? 0) + (storage?.perfScore ?? 0);
  const ramGb = ram?.ramGb ?? 0;
  const storageGb = storage?.storageGb ?? 0;

  if (cpu && cpu.socket !== goal.boardSocket) {
    errors.push(`Protsessor soketi (${cpu.socket}) ona plata (${goal.boardSocket}) ga mos emas.`);
  }
  if (ram && ram.memType !== goal.boardMem) {
    errors.push(`RAM turi (${ram.memType}) ona plata (${goal.boardMem}) ga tushmaydi.`);
  }
  if (psu && psuWatts < totalWatts) {
    errors.push(`Quvvat yetarli emas: tizim ${totalWatts}W soʻraydi, blok ${psuWatts}W.`);
  }
  if (totalPrice > goal.budget) {
    errors.push(`Byudjetdan oshib ketdi: ${totalPrice} > ${goal.budget} sh.b.`);
  }
  if (ramGb < goal.minRamGb) {
    errors.push(`Kamida ${goal.minRamGb} GB RAM kerak.`);
  }
  if (storageGb < goal.minStorageGb) {
    errors.push(`Kamida ${goal.minStorageGb} GB xotira kerak.`);
  }
  if (goal.requireSsd && storage && !storage.isSsd) {
    errors.push('Tezkor yuklanish uchun SSD disk zarur.');
  }
  if (perfScore < goal.minPerf) {
    errors.push(`Umumiy quvvat yetarli emas (${perfScore} < ${goal.minPerf}).`);
  }

  return {
    valid: errors.length === 0,
    totalPrice,
    totalWatts,
    psuWatts,
    perfScore,
    ramGb,
    storageGb,
    errors,
  };
}

export function generateSeededPcLevel(seed: string, order: number): PcLevel {
  const rng = createSeededRng(seed);
  const proMode = rng() > 0.5;
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik kompyuter buyurtmasi' : `Buyurtma #${order}`,
    tier: proMode ? 'qiyin' : 'orta',
    scenario: proMode
      ? 'S2 DDR5 plata ustida kuchli dasturlash stansiyasi yigʻing.'
      : 'S1 DDR4 plata ustida tejamkor va SSD li oʻquv kompyuteri yigʻing.',
    goal: proMode
      ? {
          boardSocket: 'S2',
          boardMem: 'DDR5',
          budget: 560,
          minPerf: 130,
          minRamGb: 16,
          minStorageGb: 512,
          requireSsd: true,
        }
      : {
          boardSocket: 'S1',
          boardMem: 'DDR4',
          budget: 360,
          minPerf: 85,
          minRamGb: 16,
          minStorageGb: 256,
          requireSsd: true,
        },
    parMoves: 4,
    hints: [
      'Avval ona plataning soketi va RAM turiga mos CPU hamda RAM tanlang.',
      'Quvvat bloki tizim sarfidan kam boʻlmasligi shart.',
      'Byudjet va minimal SSD/RAM talablarini birgalikda tekshiring.',
    ],
    referenceBuild: proMode
      ? { cpu: 'cpu-pro', ram: 'ram-16-d5', storage: 'ssd-512', psu: 'psu-500' }
      : { cpu: 'cpu-mid', ram: 'ram-16-d4', storage: 'ssd-256', psu: 'psu-500' },
    isProcedural: true,
  };
}

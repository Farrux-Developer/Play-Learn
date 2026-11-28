import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface TextCue {
  id: string;
  label: string;
  matches: boolean;
}

export interface AiHumanLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  topic: string;
  excerpt: string;
  source: 'ai' | 'human';
  cues: TextCue[];
  explanation: string;
  parMistakes: number;
  hints: [string, string, string];
  isProcedural?: boolean;
}

export function evaluateAiHumanInspection(
  level: AiHumanLevel,
  selectedCueIds: readonly string[],
  verdict: 'ai' | 'human',
  mistakes: number
): { solved: boolean; error?: string; stars: 1 | 2 | 3 } {
  if (verdict !== level.source) {
    return {
      solved: false,
      error: level.source === 'ai'
        ? 'Bu matnda qolip (andoza) iboralar va umumiy gaplar koʻp — model andozasi!'
        : 'Bu matnda jonli kuzatuv va aniq shaxsiy tafsilotlar bor — inson yozuvi!',
      stars: 1,
    };
  }
  const required = level.cues.filter((c) => c.matches).map((c) => c.id);
  const picked = new Set(selectedCueIds);
  if (required.some((id) => !picked.has(id))) {
    return {
      solved: false,
      error: 'Avval matn uslubini tushuntiradigan belgi(lar)ni tanlang.',
      stars: 1,
    };
  }
  const stars: 1 | 2 | 3 = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
  return { solved: true, stars };
}

export function generateSeededAiHumanLevel(seed: string, order: number): AiHumanLevel {
  const rng = createSeededRng(seed);
  const isAi = rng() > 0.5;
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik matn tahlili' : `Uslub tekshiruvi #${order}`,
    tier: 'qiyin',
    topic: 'Samarqandda bahor',
    excerpt: isAi
      ? 'Xulosa qilib aytganda, bahor fasli koʻplab ijobiy jihatlarga ega boʻlib, har tomonlama muhim ahamiyat kasb etadi. Birinchidan, tabiat uygʻonadi; ikkinchidan, imkoniyatlar kengayadi.'
      : 'Ertalab Registon ortidagi novvoyxonadan chiqqan issiq non hidi salqin havoga aralashib, maktab hovlisigacha yetib keldi.',
    source: isAi ? 'ai' : 'human',
    cues: isAi
      ? [
          { id: 'c1', label: 'Andoza kirish/xulosa ("Xulosa qilib aytganda...")', matches: true },
          { id: 'c2', label: 'Aniq joy va hid/kuzatuv tafsiloti', matches: false },
        ]
      : [
          { id: 'c1', label: 'Andoza kirish/xulosa ("Xulosa qilib aytganda...")', matches: false },
          { id: 'c2', label: 'Aniq joy va hid/kuzatuv tafsiloti', matches: true },
        ],
    explanation: isAi
      ? 'Matn aniq voqeasiz umumiy qoliplarni sanab oʻtgan.'
      : 'Aniq makon, vaqt va sezgi tafsiloti inson tajribasiga xos.',
    parMistakes: 0,
    hints: [
      'Matnda aniq hayotiy tafsilot bormi yoki umumiy "birinchidan/ikkinchidan" qolipimi?',
      'Qolipga mos belgini belgilang va manbani tanlang.',
      isAi ? 'Manba: AI andozasi.' : 'Manba: Inson yozuvi.',
    ],
    isProcedural: true,
  };
}

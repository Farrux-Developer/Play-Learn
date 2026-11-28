import { getDailySeed } from '../rng';
import { computeBubbleSwaps, computeMinSwaps, generateSeededSortLevel, type SortLevel } from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: SortLevel['tier'],
  initial: number[],
  hints: [string, string, string]
): SortLevel {
  return {
    id,
    order,
    title,
    tier,
    initial,
    parSwaps: computeMinSwaps(initial),
    bubbleSwaps: computeBubbleSwaps(initial),
    hints,
  };
}

export const HANDCRAFTED_SORT_LEVELS: SortLevel[] = [
  makeLevel('1', 1, 'Bitta almashtirish', 'oson', [3, 8, 5, 10], [
    'Faqat ikki qoʻshni son oʻrnidan siljigan.',
    '8 va 5 ni almashtirsangiz qator tayyor boʻladi.',
    '2-va 3-elementlarni bosing.',
  ]),
  makeLevel('2', 2, 'Teskari juftlik', 'oson', [12, 6, 18, 15], [
    'Ikkita almashtirish yetarli.',
    '12 bilan 6 ni, keyin 18 bilan 15 ni almashtiring.',
    'Har juftlikni oʻz joyiga qoʻying.',
  ]),
  makeLevel('3', 3, 'Uch elementli sikl', 'oson', [9, 3, 6, 12], [
    '9, 3 va 6 doira boʻlib almashgan.',
    'Avval 3 ni birinchi oʻringa qoʻying, keyin 6 va 9 ni joylang.',
    'Jami 2 ta almashtirish kifoya.',
  ]),
  makeLevel('4', 4, 'Bozor narxlari', 'oson', [25, 10, 15, 20, 5], [
    'Eng arzon (5) oxirida turibdi — uni toʻgʻri boshiga olib keling.',
    'Selection sort usuli bilan eng kichigini oʻz joyiga qoʻying.',
    '5↔25, keyin 10 allaqachon joyida emas (2-oʻrin), 10↔25 tartibida davom eting.',
  ]),
  makeLevel('5', 5, 'Teskari qator', 'orta', [30, 24, 18, 12, 6], [
    'Toʻliq teskari qatorda chetdagi juftliklarni almashtiring.',
    '30↔6 va 24↔12 bilan atigi 2 almashtirish ketadi!',
    'Pufakchali saralashda 10 ta almashtirish boʻlar edi.',
  ]),
  makeLevel('6', 6, 'Qoʻshni emas, uzoq sakrash', 'orta', [40, 10, 20, 30, 50, 5], [
    '5 ni toʻgʻridan-toʻgʻri birinchi oʻringa olib chiqing.',
    'Keyin 40 ni 50 oldiga olib boring.',
    'Eng kam almashtirish: 5 ta.',
  ]),
  makeLevel('7', 7, 'Harorat koʻrsatkichlari', 'orta', [19, 12, 27, 8, 22, 15], [
    'Eng kichik son 8 dan boshlang.',
    '8 ni 19 bilan almashtiring, soʻng 12 joyida.',
    'Qolganlarni ketma-ket minimal almashtirish bilan joylang.',
  ]),
  makeLevel('8', 8, 'Ikki juft almashinuv', 'orta', [14, 7, 28, 21, 42, 35], [
    'Har ikki qoʻshni son oʻzaro teskari.',
    '14↔7, 28↔21, 42↔35.',
    'Jami 3 ta almashtirish yetarli.',
  ]),
  makeLevel('9', 9, 'Aralash 6 talik', 'orta', [55, 22, 11, 44, 66, 33], [
    '11 ni birinchi oʻringa olib chiqing.',
    '33 ni 3-oʻringa qoʻying.',
    'Sikllarni kam almashtirishda tugating.',
  ]),
  makeLevel('10', 10, 'Katta sakrash', 'qiyin', [70, 30, 50, 10, 60, 20, 40], [
    '7 ta element — pufakchali usul 12 almashtirish qiladi.',
    'Selection usulida har elementni toʻgʻri indeksiga qoʻying.',
    '10↔70 dan boshlang.',
  ]),
  makeLevel('11', 11, 'Teskari 7 talik', 'qiyin', [77, 66, 55, 44, 33, 22, 11], [
    'Simmetrik juftliklarni almashtiring.',
    '77↔11, 66↔22, 55↔33 — atigi 3 ta almashtirish!',
    '44 markazda joyida turibdi.',
  ]),
  makeLevel('12', 12, 'Ustaxona chempioni', 'qiyin', [45, 90, 15, 75, 30, 60, 5, 100], [
    'Eng kichik 5 ni 1-oʻringa olib chiqing.',
    'Har qadamda kamida bitta elementni doimiy oʻrniga qoʻying.',
    'Minimum almashtirish soniga yetishga harakat qiling.',
  ]),
];

export function getSortLevels(isoDate: string): SortLevel[] {
  return [
    ...HANDCRAFTED_SORT_LEVELS,
    generateSeededSortLevel('sort-proc-13', 13, 6),
    generateSeededSortLevel('sort-proc-14', 14, 7),
    generateSeededSortLevel(`${getDailySeed(isoDate)}-sort`, 15, 7),
  ];
}

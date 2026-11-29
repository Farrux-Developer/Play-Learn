import { getDailySeed } from '../rng';
import {
  generateSeededParsonsLevel,
  scrambleWithSeed,
  type ParsonsLevel,
} from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: ParsonsLevel['tier'],
  referenceLines: string[],
  expectedOutput: string[],
  hints: [string, string, string]
): ParsonsLevel {
  return {
    id,
    order,
    title,
    tier,
    scrambledLines: scrambleWithSeed(referenceLines, `parsons-${id}`),
    expectedOutput,
    parMoves: referenceLines.length,
    hints,
    referenceLines,
  };
}

export const HANDCRAFTED_PARSONS_LEVELS: ParsonsLevel[] = [
  makeLevel('1', 1, 'Salom chop etish', 'oson', ['ism = "Ali"', 'chopEt(ism)'], ['Ali'], [
    'Avval oʻzgaruvchi yaratiladi.',
    'Keyin chopEt(ism) chaqiriladi.',
    '1: ism = "Ali", 2: chopEt(ism).',
  ]),
  makeLevel('2', 2, 'Ikki son yigʻindisi', 'oson', ['x = 5', 'y = 7', 'chopEt(x + y)'], ['12'], [
    'x va y eʼlon qilinmasdan x + y ni hisoblab boʻlmaydi.',
    'Avval x = 5 va y = 7 ni qoʻying.',
    'Oxirgi qatorda chopEt(x + y) turadi.',
  ]),
  makeLevel('3', 3, 'Qiymatni yangilash', 'oson', ['masofa = 10', 'masofa = masofa + 5', 'chopEt(masofa)'], ['15'], [
    'masofa avval 10 boʻlishi kerak.',
    'Keyin masofa + 5 bilan 15 ga aylanadi.',
    'Oxirida chopEt(masofa) natijani chiqaradi.',
  ]),
  makeLevel('4', 4, 'Ketma-ket hisob', 'oson', ['narx = 4', 'soni = 3', 'jami = narx * soni', 'chopEt(jami)'], ['12'], [
    'narx va soni qiymatlarini birinchi qoʻying.',
    'jami = narx * soni ulardan keyin keladi.',
    'chopEt(jami) oxirgi qatorda.',
  ]),
  makeLevel('5', 5, 'Shartli tekshiruv', 'orta', [
    'yosh = 14',
    'agar (yosh >= 12) {',
    '  chopEt("Ruxsat")',
    '}',
  ], ['Ruxsat'], [
    'yosh oʻzgaruvchisi agar qatoridan oldin kelishi shart.',
    'agar (...) { qatoridan keyin ichki chopEt keladi.',
    'Yopuvchi } qavs eng oxirida turadi.',
  ]),
  makeLevel('6', 6, 'Sikl bilan sanash', 'orta', [
    'jami = 0',
    'takrorla(4) {',
    '  jami = jami + 2',
    '}',
    'chopEt(jami)',
  ], ['8'], [
    'jami = 0 sikldan oldin boshlanadi.',
    'Sikl ichida jami = jami + 2 bajariladi.',
    '} yopilgandan keyin chopEt(jami) chaqiriladi.',
  ]),
  makeLevel('7', 7, 'Almashtirish (Swap)', 'orta', [
    'a = 1',
    'b = 9',
    'vaqtincha = a',
    'a = b',
    'b = vaqtincha',
    'chopEt(a)',
  ], ['9'], [
    'Avval a = 1 va b = 9 beriladi.',
    'a ni yoʻqotmaslik uchun vaqtincha = a saqlanadi.',
    'Keyin a = b, b = vaqtincha va chopEt(a).',
  ]),
  makeLevel('8', 8, 'Chegirma hisoblash', 'orta', [
    'narx = 100',
    'chegirma = 20',
    'yakun = narx - chegirma',
    'agar (yakun < 90) {',
    '  chopEt(yakun)',
    '}',
  ], ['80'], [
    'narx va chegirma birinchi beriladi.',
    'yakun hisoblangandan keyin agar tekshiradi.',
    'Ichki chopEt dan soʻng } keladi.',
  ]),
  makeLevel('9', 9, 'Juftlik yigʻindisi', 'qiyin', [
    's = 0',
    'i = 1',
    'takrorla(3) {',
    '  s = s + i',
    '  i = i + 1',
    '}',
    'chopEt(s)',
  ], ['6'], [
    's = 0 va i = 1 sikldan oldin.',
    'Sikl ichida avval s = s + i, keyin i = i + 1.',
    'Oxirida chopEt(s) chiqadi.',
  ]),
  makeLevel('10', 10, 'Eng kattasini topish', 'qiyin', [
    'a = 12',
    'b = 19',
    'katta = a',
    'agar (b > katta) {',
    '  katta = b',
    '}',
    'chopEt(katta)',
  ], ['19'], [
    'a, b va katta = a boshida turadi.',
    'agar (b > katta) { ichida katta = b.',
    'Yopuvchi } va chopEt(katta).',
  ]),
  makeLevel('11', 11, 'Kvadrat jadval', 'qiyin', [
    'n = 2',
    'takrorla(3) {',
    '  n = n * 2',
    '}',
    'chopEt(n)',
  ], ['16'], [
    'n = 2 birinchi qator.',
    'takrorla(3) ichida n = n * 2.',
    'Oxirida chopEt(n) (2*2*2*2 = 16).',
  ]),
  makeLevel('12', 12, 'Toki sikli', 'qiyin', [
    'qadam = 3',
    'toki (qadam > 0) {',
    '  chopEt(qadam)',
    '  qadam = qadam - 1',
    '}',
  ], ['3', '2', '1'], [
    'qadam = 3 boshida.',
    'toki ichida avval chopEt(qadam), keyin qadam = qadam - 1.',
    '} eng oxirida yopiladi.',
  ]),
];

export function getParsonsLevels(isoDate: string): ParsonsLevel[] {
  return [
    ...HANDCRAFTED_PARSONS_LEVELS,
    generateSeededParsonsLevel('parsons-proc-13', 13),
    generateSeededParsonsLevel('parsons-proc-14', 14),
    generateSeededParsonsLevel(`${getDailySeed(isoDate)}-parsons`, 15),
  ];
}

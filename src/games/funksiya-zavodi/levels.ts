import { getDailySeed } from '../rng';
import {
  evaluatePipeline,
  generateSeededFunctionLevel,
  type FunctionLevel,
  type PipeFnId,
} from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: FunctionLevel['tier'],
  availableFns: PipeFnId[],
  inputs: number[],
  referencePipeline: PipeFnId[],
  hints: [string, string, string]
): FunctionLevel {
  return {
    id,
    order,
    title,
    tier,
    availableFns,
    inputs,
    expectedOutputs: evaluatePipeline(referencePipeline, inputs),
    parSlots: referencePipeline.length,
    hints,
    referencePipeline,
  };
}

export const HANDCRAFTED_FUNCTION_LEVELS: FunctionLevel[] = [
  makeLevel('1', 1, 'Ikki barobar', 'oson', ['add1', 'mul2'], [2, 5, 8], ['mul2'], [
    'Har bir son 2 ga koʻpaygan.',
    'ikkiBarobar(x) funksiyasini tanlang.',
    'Zanjir: ikkiBarobar(x).',
  ]),
  makeLevel('2', 2, 'Avval qoʻsh, keyin ikki barobar', 'oson', ['add1', 'mul2'], [1, 3, 5], ['add1', 'mul2'], [
    '(x + 1) * 2 natijasini beradi.',
    'Avval qosh1(x), keyin ikkiBarobar(x).',
    'Tartib: qosh1(x) → ikkiBarobar(x).',
  ]),
  makeLevel('3', 3, 'Tartib farq qiladi!', 'oson', ['add1', 'mul2'], [1, 3, 5], ['mul2', 'add1'], [
    '2 * x + 1 — toq sonlar hosil boʻladi.',
    'Avval ikkiBarobar(x), keyin qosh1(x).',
    'Tartib: ikkiBarobar(x) → qosh1(x).',
  ]),
  makeLevel('4', 4, 'Uch qoʻsh va ayir', 'oson', ['add3', 'sub2', 'mul2'], [2, 4, 6], ['mul2', 'add3'], [
    '2 -> 7, 4 -> 11, 6 -> 15.',
    'Avval 2 ga koʻpaytirib, keyin 3 qoʻshing.',
    'ikkiBarobar(x) → qosh3(x).',
  ]),
  makeLevel('5', 5, 'Kvadrat zavodi', 'orta', ['sq', 'add1', 'sub2'], [2, 3, 4], ['sq', 'sub2'], [
    '2 -> 2, 3 -> 7, 4 -> 14.',
    'Avval kvadratga koʻtaring (4, 9, 16), keyin 2 ayiring.',
    'kvadrat(x) → ayir2(x).',
  ]),
  makeLevel('6', 6, 'Kichraytirish konveyeri', 'orta', ['half', 'add3', 'mul3'], [4, 8, 12], ['half', 'add3'], [
    '4 -> 5, 8 -> 7, 12 -> 9.',
    'Avval teng yarmiga boʻling, keyin 3 qoʻshing.',
    'yarim(x) → qosh3(x).',
  ]),
  makeLevel('7', 7, 'Uch bosqichli zanjir', 'orta', ['add1', 'mul3', 'sub2'], [1, 2, 3], ['add1', 'mul3', 'sub2'], [
    '1 -> 4, 2 -> 7, 3 -> 10.',
    '3 * (x + 1) - 2.',
    'qosh1(x) → uchBarobar(x) → ayir2(x).',
  ]),
  makeLevel('8', 8, 'Ikki marta ikkilash (4x)', 'orta', ['mul2', 'add1', 'sub2'], [2, 5, 7], ['mul2', 'mul2', 'add1'], [
    '2 -> 9, 5 -> 21, 7 -> 29.',
    '4 * x + 1 hosil qilish uchun ikkiBarobar ni ikki marta qoʻying.',
    'ikkiBarobar → ikkiBarobar → qosh1.',
  ]),
  makeLevel('9', 9, 'Kvadrat va uch barobar', 'qiyin', ['sq', 'mul3', 'add1'], [1, 2, 3], ['add1', 'sq', 'mul3'], [
    '1 -> 12, 2 -> 27, 3 -> 48.',
    '3 * (x + 1)^2.',
    'qosh1 → kvadrat → uchBarobar.',
  ]),
  makeLevel('10', 10, 'Butun boʻlish va kvadrat', 'qiyin', ['half', 'sq', 'add3'], [4, 6, 8], ['half', 'sq', 'add3'], [
    '4 -> 7, 6 -> 12, 8 -> 19.',
    '(x // 2)^2 + 3.',
    'yarim → kvadrat → qosh3.',
  ]),
];

export function getFunctionLevels(isoDate: string): FunctionLevel[] {
  return [
    ...HANDCRAFTED_FUNCTION_LEVELS,
    generateSeededFunctionLevel('fn-proc-11', 11),
    generateSeededFunctionLevel(`${getDailySeed(isoDate)}-fn`, 12),
  ];
}

import { getDailySeed } from '../rng';
import { generateSeededBinaryLevel, type BinarySearchLevel } from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: BinarySearchLevel['tier'],
  max: number,
  secret: number
): BinarySearchLevel {
  const parGuesses = Math.ceil(Math.log2(max + 1));
  return {
    id,
    order,
    title,
    tier,
    min: 1,
    max,
    secret,
    parGuesses,
    hints: [
      'Oraliqning oʻrtasini sinab, yarim sonlarni darhol chiqarib tashlang.',
      `1..${max} oraligʻida ikkilik qidirish maksimum ${parGuesses} qadam oladi.`,
      'Agar "Kattaroq" desa chap qismni, "Kichikroq" desa oʻng qismni tashlang.',
    ],
  };
}

export const HANDCRAFTED_BINARY_LEVELS: BinarySearchLevel[] = [
  makeLevel('1', 1, 'Kichik oraliq (1..15)', 'oson', 15, 11),
  makeLevel('2', 2, 'Chekka yaqini (1..15)', 'oson', 15, 3),
  makeLevel('3', 3, 'Birinchi oʻrta (1..31)', 'oson', 31, 16),
  makeLevel('4', 4, 'Oʻttiz bir ichida (1..31)', 'oson', 31, 25),
  makeLevel('5', 5, 'Oltmish uch ichida (1..63)', 'orta', 63, 19),
  makeLevel('6', 6, 'Juft chegarasi (1..63)', 'orta', 63, 52),
  makeLevel('7', 7, 'Yuzlik oraliq (1..100)', 'orta', 100, 73),
  makeLevel('8', 8, 'Pastki chorak (1..127)', 'orta', 127, 14),
  makeLevel('9', 9, 'Ikki yuz ellik besh (1..255)', 'qiyin', 255, 198),
  makeLevel('10', 10, 'Besh yuzlik lugʻat (1..500)', 'qiyin', 500, 312),
];

export function getBinaryLevels(isoDate: string): BinarySearchLevel[] {
  return [
    ...HANDCRAFTED_BINARY_LEVELS,
    generateSeededBinaryLevel('binary-proc-11', 11, 1000),
    generateSeededBinaryLevel(`${getDailySeed(isoDate)}-binary`, 12, 1023),
  ];
}

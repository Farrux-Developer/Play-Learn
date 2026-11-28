import { getDailySeed } from '../rng';
import { countTargetOnes, generateSeededPixelLevel, type PixelLevel } from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: PixelLevel['tier'],
  mode: PixelLevel['mode'],
  targetRows: string[],
  hints: [string, string, string]
): PixelLevel {
  return {
    id,
    order,
    title,
    tier,
    mode,
    targetRows,
    parClicks: countTargetOnes(targetRows),
    hints,
  };
}

export const HANDCRAFTED_PIXEL_LEVELS: PixelLevel[] = [
  makeLevel('1', 1, 'Oddiy plyus (+)', 'oson', 'binary', [
    '00000000',
    '00011000',
    '00011000',
    '01111110',
    '01111110',
    '00011000',
    '00011000',
    '00000000',
  ], ['0 — boʻsh katak, 1 — boʻyalgan katak.', 'Markaziy 2 ustun va 2 qator boʻyaladi.', 'Har qatordagi 1 raqamlari oʻrnini bosing.']),
  makeLevel('2', 2, 'Kvadrat ramka', 'oson', 'binary', [
    '00000000',
    '01111110',
    '01000010',
    '01000010',
    '01000010',
    '01000010',
    '01111110',
    '00000000',
  ], ['Faqat tashqi kvadrat chetini boʻyang.', '2- va 7-qatorlar 6 ta 1 dan iborat.', 'Ichki qism boʻsh qoladi.']),
  makeLevel('3', 3, 'Yurakcha', 'oson', 'binary', [
    '00000000',
    '01100110',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00011000',
    '00000000',
  ], ['Yuqori ikki tepadan boshlang.', '3- va 4-qatorlar toʻliq boʻyaladi.', 'Pastga qarab torayib boradi.']),
  makeLevel('4', 4, 'Yoʻl koʻrsatkichi →', 'oson', 'binary', [
    '00000000',
    '00001000',
    '00001100',
    '11111110',
    '11111110',
    '00001100',
    '00001000',
    '00000000',
  ], ['Oʻngga qaragan strelka chizing.', 'Oʻrta ikki qator 7 ta 1 dan iborat.', 'Oʻng uchi uchburchak hosil qiladi.']),
  makeLevel('5', 5, 'Tabassum', 'orta', 'binary', [
    '00000000',
    '00100100',
    '00100100',
    '00000000',
    '01000010',
    '00111100',
    '00000000',
    '00000000',
  ], ['Ikki koʻz 2- va 3-qatorlarda.', 'Tabassum yoyi 5- va 6-qatorlarda.', 'Har 1 ni diqqat bilan joylang.']),
  makeLevel('6', 6, 'RLE kirish: chiziqlar', 'orta', 'rle', [
    '11111111',
    '00000000',
    '00111100',
    '00111100',
    '00000000',
    '11111111',
    '00000000',
    '00000000',
  ], ['B — boʻyalgan, O — boʻsh katak.', '8B qatori barcha 8 katakni boʻyashni bildiradi.', '2O 4B 2O = 2 boʻsh, 4 rangli, 2 boʻsh.']),
  makeLevel('7', 7, 'Girih rombi', 'orta', 'rle', [
    '00011000',
    '00100100',
    '01000010',
    '10000001',
    '10000001',
    '01000010',
    '00100100',
    '00011000',
  ], ['Oʻrtadan chetlarga kengayadigan romb.', 'Har qatorda chap va oʻng chegaralarni boʻyang.', 'Simmetriyani saqlang.']),
  makeLevel('8', 8, 'Minoracha', 'orta', 'rle', [
    '01011010',
    '01111110',
    '00111100',
    '00100100',
    '00111100',
    '00111100',
    '01111110',
    '00000000',
  ], ['Yuqorisida tishli devor bor.', '4-qatorda kichik deraza boʻsh qoladi.', 'Asosi 6 katak kenglikda.']),
  makeLevel('9', 9, 'Raketacha', 'qiyin', 'rle', [
    '00011000',
    '00111100',
    '00100100',
    '00111100',
    '01111110',
    '01011010',
    '00011000',
    '00100100',
  ], ['Uchi 2 ta katakdan boshlanadi.', '3-qatorda oyna uchun 2O qoldiring.', 'Pastki qanotlar chetga chiqadi.']),
  makeLevel('10', 10, 'Shaxmat naqshi', 'qiyin', 'rle', [
    '10101010',
    '01010101',
    '10101010',
    '01010101',
    '00000000',
    '00111100',
    '00111100',
    '00000000',
  ], ['Yuqori 4 qator 1B 1O navbatlashadi.', 'Pastda 4x2 kichik blok bor.', 'Qator raqamini diqqat bilan tekshiring.']),
];

export function getPixelLevels(isoDate: string): PixelLevel[] {
  return [
    ...HANDCRAFTED_PIXEL_LEVELS,
    generateSeededPixelLevel('pixel-proc-11', 11),
    generateSeededPixelLevel(`${getDailySeed(isoDate)}-pixel`, 12),
  ];
}

import { getDailySeed } from '../rng';
import {
  generateSeededBitLevel,
  numberToBits,
  numberToHexByte,
  popcount,
  type BitGoalMode,
  type BitLevel,
} from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: BitLevel['tier'],
  mode: BitGoalMode,
  targetByte: number,
  displayPrompt: string
): BitLevel {
  const parMoves = Math.max(1, popcount(targetByte));
  return {
    id,
    order,
    title,
    tier,
    mode,
    targetByte,
    displayPrompt,
    parMoves,
    hints: [
      'Chapdan oʻngga eng katta bit qiymatini solishtiring (128, 64, 32, 16, 8, 4, 2, 1).',
      `Jami ${parMoves} ta chiroqni yoqish yetarli.`,
      `Ikkilik koʻrinishi: ${numberToBits(targetByte).map((b) => (b ? '1' : '0')).join('')}`,
    ],
  };
}

export const HANDCRAFTED_BIT_LEVELS: BitLevel[] = [
  makeLevel('1', 1, 'Birinchi bitlar (5)', 'oson', 'decimal', 5, 'Oʻnlik son: 5'),
  makeLevel('2', 2, 'Oʻn ikki (12)', 'oson', 'decimal', 12, 'Oʻnlik son: 12'),
  makeLevel('3', 3, 'Yigirma yetti (27)', 'oson', 'decimal', 27, 'Oʻnlik son: 27'),
  makeLevel('4', 4, 'Ellik besh (55)', 'oson', 'decimal', 55, 'Oʻnlik son: 55'),
  makeLevel('5', 5, 'Yuz oʻn (110)', 'orta', 'decimal', 110, 'Oʻnlik son: 110'),
  makeLevel('6', 6, 'Bir yuz yetmish uch (173)', 'orta', 'decimal', 173, 'Oʻnlik son: 173'),
  makeLevel('7', 7, 'Toʻliq bayt (255)', 'orta', 'decimal', 255, 'Oʻnlik son: 255'),
  makeLevel('8', 8, 'ASCII harf: A (65)', 'orta', 'ascii', 65, 'ASCII harf: "A" (kod 65)'),
  makeLevel('9', 9, 'ASCII harf: O (79)', 'orta', 'ascii', 79, 'ASCII harf: "O" (kod 79)'),
  makeLevel('10', 10, 'ASCII harf: k (107)', 'qiyin', 'ascii', 107, 'ASCII kichik harf: "k" (kod 107)'),
  makeLevel('11', 11, `HEX rang kanali: 0x${numberToHexByte(0x3a)}`, 'qiyin', 'hex', 0x3a, 'HEX bayt: 0x3A (58)'),
  makeLevel('12', 12, `HEX zaʼfaron: 0x${numberToHexByte(0xf5)}`, 'qiyin', 'hex', 0xf5, 'HEX bayt: 0xF5 (245)'),
];

export function getBitLevels(isoDate: string): BitLevel[] {
  return [
    ...HANDCRAFTED_BIT_LEVELS,
    generateSeededBitLevel('bit-proc-13', 13),
    generateSeededBitLevel('bit-proc-14', 14),
    generateSeededBitLevel(`${getDailySeed(isoDate)}-bit`, 15),
  ];
}

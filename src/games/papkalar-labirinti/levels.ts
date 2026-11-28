import { getDailySeed } from '../rng';
import {
  computeRelativePath,
  generateSeededFolderLevel,
  TREE_FOLDERS,
  type FolderLevel,
} from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: FolderLevel['tier'],
  mode: FolderLevel['mode'],
  startDir: string,
  targetDir: string,
  fileName: string
): FolderLevel {
  const referencePath =
    mode === 'absolute' ? targetDir : computeRelativePath(startDir, targetDir);
  return {
    id,
    order,
    title,
    tier,
    mode,
    startDir,
    targetDir,
    fileName,
    folders: TREE_FOLDERS,
    parSteps: Math.max(1, referencePath.split('/').filter(Boolean).length),
    hints: [
      mode === 'absolute'
        ? 'Mutlaq yoʻl "/" ildizidan toʻliq yoziladi.'
        : 'Nisbiy yoʻlda yuqoriga chiqish uchun "..", pastga tushish uchun papka nomini yozing.',
      `Joriy joy: ${startDir} → Maqsad: ${targetDir}.`,
      `Namuna yoʻl: ${referencePath}`,
    ],
    referencePath,
  };
}

export const HANDCRAFTED_FOLDER_LEVELS: FolderLevel[] = [
  makeLevel('1', 1, 'Mutlaq yoʻl: Hujjatlar', 'oson', 'absolute', '/', '/uy/hujjatlar', 'daftar.txt'),
  makeLevel('2', 2, 'Mutlaq yoʻl: Maktab', 'oson', 'absolute', '/uy/rasmlar', '/uy/hujjatlar/maktab', 'jadval.txt'),
  makeLevel('3', 3, 'Mutlaq yoʻl: Veb loyiha', 'oson', 'absolute', '/', '/uy/loyihalar/veb', 'index.html'),
  makeLevel('4', 4, 'Ichki papkaga kirish (nisbiy)', 'oson', 'relative', '/uy', '/uy/hujjatlar/hisobot', 'hisobot.txt'),
  makeLevel('5', 5, 'Bir pogʻona yuqoriga (..)', 'orta', 'relative', '/uy/hujjatlar/maktab', '/uy/hujjatlar', 'qoidalar.txt'),
  makeLevel('6', 6, 'Qoʻshni papkaga oʻtish', 'orta', 'relative', '/uy/hujjatlar', '/uy/rasmlar', 'foto.png'),
  makeLevel('7', 7, 'Chuqur koʻchish', 'orta', 'relative', '/uy/rasmlar/samarqand', '/uy/hujjatlar/maktab', 'insho.txt'),
  makeLevel('8', 8, 'Arxivga uzatish (mutlaq)', 'orta', 'absolute', '/uy/loyihalar/kod', '/arxiv/2026', 'zaxira.zip'),
  makeLevel('9', 9, 'Koddan Veb ga oʻtish', 'qiyin', 'relative', '/uy/loyihalar/kod', '/uy/loyihalar/veb', 'app.js'),
  makeLevel('10', 10, 'Ildiz orqali Arxivga', 'qiyin', 'relative', '/uy/hujjatlar/hisobot', '/arxiv/2026', 'arxiv.json'),
];

export function getFolderLevels(isoDate: string): FolderLevel[] {
  return [
    ...HANDCRAFTED_FOLDER_LEVELS,
    generateSeededFolderLevel('folder-proc-11', 11),
    generateSeededFolderLevel(`${getDailySeed(isoDate)}-folder`, 12),
  ];
}

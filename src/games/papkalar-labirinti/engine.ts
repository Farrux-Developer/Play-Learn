import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface FolderLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mode: 'absolute' | 'relative';
  startDir: string;
  targetDir: string;
  fileName: string;
  folders: string[];
  parSteps: number;
  hints: [string, string, string];
  referencePath: string;
  isProcedural?: boolean;
}

export function resolveVirtualPath(startDir: string, rawInput: string): string {
  const input = rawInput.trim().replaceAll('\\', '/');
  if (!input) return startDir;

  const isAbs = input.startsWith('/');
  const baseParts = isAbs ? [] : startDir.split('/').filter(Boolean);
  const parts = input.split('/').filter(Boolean);

  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      if (baseParts.length > 0) baseParts.pop();
    } else {
      baseParts.push(part);
    }
  }
  return '/' + baseParts.join('/');
}

export function verifyFolderDelivery(
  level: FolderLevel,
  rawPath: string,
  validFolders: readonly string[]
): { ok: boolean; resolved: string; error?: string } {
  const trimmed = rawPath.trim();
  if (!trimmed) {
    return { ok: false, resolved: level.startDir, error: 'Yoʻlni kiriting yoki papka tugmalarini bosing.' };
  }
  if (level.mode === 'absolute' && !trimmed.startsWith('/')) {
    return { ok: false, resolved: level.startDir, error: 'Mutlaq yoʻl "/" belgisi bilan boshlanishi shart.' };
  }
  if (level.mode === 'relative' && trimmed.startsWith('/')) {
    return { ok: false, resolved: level.startDir, error: 'Bu topshiriqda nisbiy yoʻldan foydalaning ("/" siz).' };
  }

  const resolved = resolveVirtualPath(level.startDir, trimmed);
  if (!validFolders.includes(resolved)) {
    return { ok: false, resolved, error: `Bunday papka topilmadi: ${resolved}` };
  }
  if (resolved !== level.targetDir) {
    return { ok: false, resolved, error: `Siz ${resolved} ga keldingiz, maqsad esa ${level.targetDir}.` };
  }
  return { ok: true, resolved };
}

export const TREE_FOLDERS: string[] = [
  '/',
  '/uy',
  '/uy/hujjatlar',
  '/uy/hujjatlar/maktab',
  '/uy/hujjatlar/hisobot',
  '/uy/rasmlar',
  '/uy/rasmlar/samarqand',
  '/uy/loyihalar',
  '/uy/loyihalar/veb',
  '/uy/loyihalar/kod',
  '/arxiv',
  '/arxiv/2026',
];

export function generateSeededFolderLevel(seed: string, order: number): FolderLevel {
  const rng = createSeededRng(seed);
  const targets = TREE_FOLDERS.filter((f) => f !== '/' && f !== '/uy');
  const startDir = targets[Math.floor(rng() * targets.length)]!;
  let targetDir = targets[Math.floor(rng() * targets.length)]!;
  if (targetDir === startDir) targetDir = '/uy/loyihalar/veb';
  const mode: 'absolute' | 'relative' = rng() > 0.5 ? 'relative' : 'absolute';
  const referencePath =
    mode === 'absolute'
      ? targetDir
      : computeRelativePath(startDir, targetDir);

  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik katalog marshruti' : `Katalog sinovi #${order}`,
    tier: 'qiyin',
    mode,
    startDir,
    targetDir,
    fileName: 'loyiha.txt',
    folders: TREE_FOLDERS,
    parSteps: Math.max(1, referencePath.split('/').filter(Boolean).length),
    hints: [
      mode === 'absolute' ? 'Mutlaq yoʻl har doim "/" dan boshlanadi.' : 'Yuqori papkaga chiqish uchun ".." yozing.',
      `Hozirgi papka: ${startDir}, maqsad: ${targetDir}.`,
      `Toʻgʻri yoʻl: ${referencePath}`,
    ],
    referencePath,
    isProcedural: true,
  };
}

export function computeRelativePath(fromDir: string, toDir: string): string {
  const a = fromDir.split('/').filter(Boolean);
  const b = toDir.split('/').filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  const ups = Array(a.length - i).fill('..');
  const downs = b.slice(i);
  const combined = [...ups, ...downs];
  return combined.length === 0 ? '.' : combined.join('/');
}

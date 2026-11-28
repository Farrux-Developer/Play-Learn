import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface FsState {
  cwd: string;
  dirs: string[];
  files: Record<string, string>;
}

export interface TerminalLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mission: string;
  initialFs: FsState;
  quickCommands: string[];
  checkSolved: (fs: FsState, outputs: string[]) => boolean;
  parCommands: number;
  hints: [string, string, string];
  referenceCommands: string[];
  isProcedural?: boolean;
}

export function cloneFs(fs: FsState): FsState {
  return {
    cwd: fs.cwd,
    dirs: [...fs.dirs],
    files: { ...fs.files },
  };
}

export function normalizePath(cwd: string, target: string): string {
  const isAbs = target.startsWith('/');
  const base = isAbs ? [] : cwd.split('/').filter(Boolean);
  for (const seg of target.split('/').filter(Boolean)) {
    if (seg === '.') continue;
    if (seg === '..') base.pop();
    else base.push(seg);
  }
  return '/' + base.join('/');
}

export function execTerminalCommand(
  fs: FsState,
  rawCmd: string
): { nextFs: FsState; output: string; error?: string } {
  const next = cloneFs(fs);
  const parts = rawCmd.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { nextFs: next, output: '' };

  const cmd = parts[0]!;
  const arg1 = parts[1];
  const arg2 = parts[2];

  if (cmd === 'pwd') {
    return { nextFs: next, output: next.cwd };
  }

  if (cmd === 'ls') {
    const targetDir = arg1 ? normalizePath(next.cwd, arg1) : next.cwd;
    if (!next.dirs.includes(targetDir)) {
      return { nextFs: next, output: '', error: `ls: ${targetDir} papkasi topilmadi` };
    }
    const prefix = targetDir === '/' ? '/' : `${targetDir}/`;
    const childDirs = next.dirs
      .filter((d) => d !== targetDir && d.startsWith(prefix) && !d.slice(prefix.length).includes('/'))
      .map((d) => `${d.slice(prefix.length)}/`);
    const childFiles = Object.keys(next.files)
      .filter((f) => f.startsWith(prefix) && !f.slice(prefix.length).includes('/'))
      .map((f) => f.slice(prefix.length));
    const items = [...childDirs, ...childFiles].sort();
    return { nextFs: next, output: items.length ? items.join('  ') : '(boʻsh)' };
  }

  if (cmd === 'cd') {
    const dest = arg1 ? normalizePath(next.cwd, arg1) : '/uy';
    if (!next.dirs.includes(dest)) {
      return { nextFs: next, output: '', error: `cd: ${dest} topilmadi` };
    }
    next.cwd = dest;
    return { nextFs: next, output: `Katalog: ${dest}` };
  }

  if (cmd === 'mkdir') {
    if (!arg1) return { nextFs: next, output: '', error: 'mkdir: papka nomini kiriting' };
    const newDir = normalizePath(next.cwd, arg1);
    const parent = newDir.slice(0, newDir.lastIndexOf('/')) || '/';
    if (!next.dirs.includes(parent)) {
      return { nextFs: next, output: '', error: `mkdir: ota papka yoʻq (${parent})` };
    }
    if (!next.dirs.includes(newDir)) next.dirs.push(newDir);
    return { nextFs: next, output: `Papka yaratildi: ${newDir}` };
  }

  if (cmd === 'touch') {
    if (!arg1) return { nextFs: next, output: '', error: 'touch: fayl nomini kiriting' };
    const newFile = normalizePath(next.cwd, arg1);
    const parent = newFile.slice(0, newFile.lastIndexOf('/')) || '/';
    if (!next.dirs.includes(parent)) {
      return { nextFs: next, output: '', error: `touch: papka topilmadi (${parent})` };
    }
    if (!(newFile in next.files)) next.files[newFile] = '';
    return { nextFs: next, output: `Fayl tayyor: ${newFile}` };
  }

  if (cmd === 'cat') {
    if (!arg1) return { nextFs: next, output: '', error: 'cat: fayl nomini kiriting' };
    const fp = normalizePath(next.cwd, arg1);
    if (!(fp in next.files)) {
      return { nextFs: next, output: '', error: `cat: ${fp} topilmadi` };
    }
    return { nextFs: next, output: next.files[fp] || '(boʻsh fayl)' };
  }

  if (cmd === 'cp') {
    if (!arg1 || !arg2) return { nextFs: next, output: '', error: 'cp: manba va manzilni yozing' };
    const src = normalizePath(next.cwd, arg1);
    if (!(src in next.files)) return { nextFs: next, output: '', error: `cp: ${src} topilmadi` };
    let dst = normalizePath(next.cwd, arg2);
    if (next.dirs.includes(dst)) {
      const baseName = src.split('/').pop()!;
      dst = dst === '/' ? `/${baseName}` : `${dst}/${baseName}`;
    }
    next.files[dst] = next.files[src]!;
    return { nextFs: next, output: `Nusxalandi: ${dst}` };
  }

  if (cmd === 'rm') {
    if (!arg1) return { nextFs: next, output: '', error: 'rm: fayl nomini kiriting' };
    const fp = normalizePath(next.cwd, arg1);
    if (!(fp in next.files)) return { nextFs: next, output: '', error: `rm: ${fp} topilmadi` };
    delete next.files[fp];
    return { nextFs: next, output: `Oʻchirildi: ${fp}` };
  }

  return {
    nextFs: next,
    output: '',
    error: `Nomaʼlum buyruq "${cmd}". Mavjud: pwd, ls, cd, mkdir, touch, cat, cp, rm`,
  };
}

export function runTerminalScript(level: TerminalLevel, commands: readonly string[]): { solved: boolean; fs: FsState; outputs: string[] } {
  let fs = cloneFs(level.initialFs);
  const outputs: string[] = [];
  for (const c of commands) {
    const res = execTerminalCommand(fs, c);
    fs = res.nextFs;
    if (res.output) outputs.push(res.output);
  }
  return { solved: level.checkSolved(fs, outputs), fs, outputs };
}

export function generateSeededTerminalLevel(seed: string, order: number): TerminalLevel {
  const rng = createSeededRng(seed);
  const dirNames = ['veb', 'loyiha', 'kod', 'bot'];
  const dName = dirNames[Math.floor(rng() * dirNames.length)]!;
  const fName = 'asos.txt';
  return {
    id: order === 12 ? 'kunlik' : `gen-${order}`,
    order,
    title: order === 12 ? 'Kunlik terminal missiyasi' : `Terminal missiyasi #${order}`,
    tier: 'qiyin',
    mission: `/uy ichida "${dName}" papkasini yarating, ichiga kiring va "${fName}" faylini yarating.`,
    initialFs: { cwd: '/uy', dirs: ['/', '/uy'], files: {} },
    quickCommands: [`mkdir ${dName}`, `cd ${dName}`, `touch ${fName}`, 'ls'],
    checkSolved: (fs) => fs.dirs.includes(`/uy/${dName}`) && `/uy/${dName}/${fName}` in fs.files,
    parCommands: 3,
    hints: [
      `mkdir ${dName} buyrugʻi bilan papka oching.`,
      `cd ${dName} bilan ichiga oʻting.`,
      `touch ${fName} faylni yaratadi.`,
    ],
    referenceCommands: [`mkdir ${dName}`, `cd ${dName}`, `touch ${fName}`],
    isProcedural: true,
  };
}

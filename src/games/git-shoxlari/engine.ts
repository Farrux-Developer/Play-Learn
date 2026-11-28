import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export interface GitCommit {
  id: string;
  message: string;
  parents: string[];
  branchHint: string;
}

export interface GitState {
  commits: GitCommit[];
  branches: Record<string, string>;
  headBranch: string;
  nextIdx: number;
}

export interface GitLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  mission: string;
  initialState: GitState;
  parCommands: number;
  quickCommands: string[];
  hints: [string, string, string];
  checkSolved: (state: GitState) => boolean;
}

export interface GitExecResult {
  nextState: GitState;
  output: string;
  error?: string;
}

export function cloneGitState(s: GitState): GitState {
  return {
    commits: s.commits.map((c) => ({ ...c, parents: [...c.parents] })),
    branches: { ...s.branches },
    headBranch: s.headBranch,
    nextIdx: s.nextIdx,
  };
}

export function execGitCommand(state: GitState, rawCmd: string): GitExecResult {
  const parts = rawCmd.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) {
    return { nextState: state, output: '', error: 'Git buyrugʻini kiriting.' };
  }
  const cmd = parts[0] === 'git' ? parts.slice(1) : parts;
  const sub = (cmd[0] ?? '').toLowerCase();
  const next = cloneGitState(state);

  if (sub === 'branch') {
    const name = cmd[1];
    if (!name) {
      return {
        nextState: next,
        output: `Shoxlar: ${Object.keys(next.branches)
          .map((b) => (b === next.headBranch ? `* ${b}` : b))
          .join(', ')}`,
      };
    }
    if (next.branches[name]) {
      return { nextState: state, output: '', error: `"${name}" shoxi allaqachon mavjud.` };
    }
    const tip = next.branches[next.headBranch]!;
    next.branches[name] = tip;
    return { nextState: next, output: `Yangi "${name}" shoxi ${tip} ga yaratildi.` };
  }

  if (sub === 'checkout') {
    if (cmd[1] === '-b' && cmd[2]) {
      const name = cmd[2];
      if (next.branches[name]) {
        return { nextState: state, output: '', error: `"${name}" shoxi allaqachon mavjud.` };
      }
      next.branches[name] = next.branches[next.headBranch]!;
      next.headBranch = name;
      return { nextState: next, output: `"${name}" shoxi yaratildi va faollashdi.` };
    }
    const target = cmd[1];
    if (!target || !next.branches[target]) {
      return { nextState: state, output: '', error: `"${target ?? ''}" shoxi topilmadi.` };
    }
    next.headBranch = target;
    return { nextState: next, output: `HEAD endi "${target}" shoxida.` };
  }

  if (sub === 'commit') {
    const msg = cmd.slice(1).join(' ').replace(/^["']|["']$/g, '') || `oʻzgarish-${next.nextIdx}`;
    const newId = `c${next.nextIdx}`;
    next.nextIdx += 1;
    const parentId = next.branches[next.headBranch]!;
    next.commits.push({
      id: newId,
      message: msg,
      parents: [parentId],
      branchHint: next.headBranch,
    });
    next.branches[next.headBranch] = newId;
    return { nextState: next, output: `[${next.headBranch} ${newId}] ${msg}` };
  }

  if (sub === 'merge') {
    const source = cmd[1];
    if (!source || !next.branches[source]) {
      return { nextState: state, output: '', error: `Birlashtirish uchun "${source ?? ''}" shoxi topilmadi.` };
    }
    if (source === next.headBranch) {
      return { nextState: state, output: '', error: 'Shoxni oʻziga birlashtirib boʻlmaydi.' };
    }
    const headTip = next.branches[next.headBranch]!;
    const srcTip = next.branches[source]!;
    if (headTip === srcTip) {
      return { nextState: next, output: `"${source}" allaqachon "${next.headBranch}" tarkibida.` };
    }
    const newId = `c${next.nextIdx}`;
    next.nextIdx += 1;
    next.commits.push({
      id: newId,
      message: `merge ${source}`,
      parents: [headTip, srcTip],
      branchHint: next.headBranch,
    });
    next.branches[next.headBranch] = newId;
    return { nextState: next, output: `"${source}" -> "${next.headBranch}" (${newId}) ga birlashtirildi.` };
  }

  return {
    nextState: state,
    output: '',
    error: `Qoʻllaniladigan buyruqlar: git branch, git checkout [-b], git commit, git merge.`,
  };
}

export function isAncestor(state: GitState, ancestorId: string, nodeId: string): boolean {
  const byId = new Map(state.commits.map((c) => [c.id, c]));
  const visited = new Set<string>();
  const stack = [nodeId];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === ancestorId) return true;
    if (visited.has(cur)) continue;
    visited.add(cur);
    const node = byId.get(cur);
    if (node) {
      for (const p of node.parents) stack.push(p);
    }
  }
  return false;
}

export function generateSeededGitLevel(seed: string, order: number): GitLevel {
  const rng = createSeededRng(seed);
  const branches = ['feat-rang', 'feat-menyu', 'fix-xato', 'feat-sahifa'];
  const branchName = branches[Math.floor(rng() * branches.length)]!;
  return {
    id: order === 12 ? 'kunlik' : `git-proc-${order}`,
    order,
    title: order === 12 ? 'Kunlik Git missiyasi' : `Shox va birlashtirish #${order}`,
    tier: 'qiyin',
    mission: `"${branchName}" shoxini oching, unga kamida 1 commit qoʻshing va "main" ga birlashtiring.`,
    initialState: {
      commits: [{ id: 'c1', message: 'boshlangʻich loyiha', parents: [], branchHint: 'main' }],
      branches: { main: 'c1' },
      headBranch: 'main',
      nextIdx: 2,
    },
    parCommands: 4,
    quickCommands: [
      `git checkout -b ${branchName}`,
      'git commit yangilanish',
      'git checkout main',
      `git merge ${branchName}`,
    ],
    hints: [
      `Avval "git checkout -b ${branchName}" bilan yangi shoxga oʻting.`,
      `"git commit yangilanish" yozib shoxda oʻzgarish saqlang.`,
      `"git checkout main" va "git merge ${branchName}" bilan yakunlang.`,
    ],
    checkSolved: (st) => {
      const mainTip = st.branches.main;
      const featTip = st.branches[branchName];
      if (!mainTip || !featTip) return false;
      return st.headBranch === 'main' && featTip !== 'c1' && isAncestor(st, featTip, mainTip);
    },
  };
}

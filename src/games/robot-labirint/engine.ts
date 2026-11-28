import { serializeBlocksToAlgo, traceAlgo, type AlgoBlock } from '@/engine/algo';
import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type Dir = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export interface RobotPos {
  x: number;
  y: number;
  dir: Dir;
}

export interface RobotLevel {
  id: string;
  order: number;
  title: string;
  tier: DifficultyTier;
  width: number;
  height: number;
  start: RobotPos;
  goal: { x: number; y: number };
  walls: Array<[number, number]>;
  coins: Array<[number, number]>;
  parLines: number;
  allowRepeat: boolean;
  allowIf: boolean;
  hints: [string, string, string];
  referenceCode: string;
  isProcedural?: boolean;
}

export interface RobotStepSnapshot {
  line: number;
  pos: RobotPos;
  collectedCoins: string[];
  note: string;
  crashed: boolean;
}

export interface RobotRunResult {
  solved: boolean;
  crashed: boolean;
  error?: string;
  snapshots: RobotStepSnapshot[];
  finalPos: RobotPos;
  collectedCoins: number;
  totalCoins: number;
  lineCount: number;
  stars: 1 | 2 | 3;
}

const DX: Record<Dir, number> = { 0: 0, 1: 1, 2: 0, 3: -1 };
const DY: Record<Dir, number> = { 0: -1, 1: 0, 2: 1, 3: 0 };

function posKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function countCodeLines(source: string): number {
  return source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && l !== '}' && !l.startsWith('#') && !l.startsWith('//')).length;
}

export function runRobotProgram(level: RobotLevel, source: string): RobotRunResult {
  const wallSet = new Set(level.walls.map(([wx, wy]) => posKey(wx, wy)));
  const coinSet = new Set(level.coins.map(([cx, cy]) => posKey(cx, cy)));
  const collected = new Set<string>();

  const pos: RobotPos = { ...level.start };
  const snapshots: RobotStepSnapshot[] = [
    {
      line: 0,
      pos: { ...pos },
      collectedCoins: [],
      note: 'Boshlangʻich nuqta',
      crashed: false,
    },
  ];
  let crashed = false;
  let crashMsg: string | undefined;

  const isWallAt = (nx: number, ny: number) =>
    nx < 0 || ny < 0 || nx >= level.width || ny >= level.height || wallSet.has(posKey(nx, ny));

  const trace = traceAlgo(source, {
    maxSteps: 180,
    envFunctions: {
      oldindaBosh: () => {
        const nx = pos.x + DX[pos.dir];
        const ny = pos.y + DY[pos.dir];
        return !isWallAt(nx, ny);
      },
      oldindaTanga: () => {
        const nx = pos.x + DX[pos.dir];
        const ny = pos.y + DY[pos.dir];
        return coinSet.has(posKey(nx, ny)) && !collected.has(posKey(nx, ny));
      },
      yur: () => {
        if (crashed) return;
        const nx = pos.x + DX[pos.dir];
        const ny = pos.y + DY[pos.dir];
        if (isWallAt(nx, ny)) {
          crashed = true;
          crashMsg = 'Robot devorga yoki maydon chetiga urildi.';
          snapshots.push({
            line: snapshots.length,
            pos: { ...pos },
            collectedCoins: Array.from(collected),
            note: crashMsg,
            crashed: true,
          });
          return;
        }
        pos.x = nx;
        pos.y = ny;
        const k = posKey(pos.x, pos.y);
        if (coinSet.has(k)) collected.add(k);
        snapshots.push({
          line: snapshots.length,
          pos: { ...pos },
          collectedCoins: Array.from(collected),
          note: `Oldinga yurdi -> (${pos.x + 1}, ${pos.y + 1})`,
          crashed: false,
        });
      },
      chap: () => {
        if (crashed) return;
        pos.dir = ((pos.dir + 3) % 4) as Dir;
        snapshots.push({
          line: snapshots.length,
          pos: { ...pos },
          collectedCoins: Array.from(collected),
          note: 'Chapga burildi',
          crashed: false,
        });
      },
      ong: () => {
        if (crashed) return;
        pos.dir = ((pos.dir + 1) % 4) as Dir;
        snapshots.push({
          line: snapshots.length,
          pos: { ...pos },
          collectedCoins: Array.from(collected),
          note: 'Oʻngga burildi',
          crashed: false,
        });
      },
      ol: () => {
        if (crashed) return;
        const k = posKey(pos.x, pos.y);
        if (coinSet.has(k)) collected.add(k);
        snapshots.push({
          line: snapshots.length,
          pos: { ...pos },
          collectedCoins: Array.from(collected),
          note: 'Tanga tekshirildi',
          crashed: false,
        });
      },
    },
  });

  const reachedGoal = pos.x === level.goal.x && pos.y === level.goal.y;
  const allCoins = collected.size === coinSet.size;
  const solved = trace.ok && !crashed && reachedGoal && allCoins;
  const lineCount = countCodeLines(source);

  let stars: 1 | 2 | 3 = 1;
  if (solved) {
    if (lineCount <= level.parLines) stars = 3;
    else if (lineCount <= level.parLines + 2) stars = 2;
    else stars = 1;
  }

  let error = trace.error ?? crashMsg;
  if (trace.ok && !crashed && !reachedGoal) {
    error = 'Robot bayroqqacha yetib bormadi.';
  } else if (trace.ok && !crashed && reachedGoal && !allCoins) {
    error = 'Bayroqqa yetdingiz, lekin barcha tangalar yigʻilmadi.';
  }

  return {
    solved,
    crashed,
    error,
    snapshots,
    finalPos: pos,
    collectedCoins: collected.size,
    totalCoins: coinSet.size,
    lineCount,
    stars,
  };
}

export function generateSeededMazeLevel(seed: string, orderNumber: number): RobotLevel {
  const rng = createSeededRng(seed);
  const width = 6;
  const height = 6;
  const startY = Math.floor(rng() * 4) + 1;
  const start: RobotPos = { x: 0, y: startY, dir: 1 };

  // Build guaranteed solvable zig-zag path from (0, startY) to (5, goalY)
  const pathCells = new Set<string>([posKey(start.x, start.y)]);
  let cx = start.x;
  let cy = start.y;
  const cmds: string[] = [];
  let curDir: Dir = 1;

  const turnTo = (target: Dir) => {
    while (curDir !== target) {
      const rightTurns = (target - curDir + 4) % 4;
      if (rightTurns === 3) {
        cmds.push('chap()');
        curDir = ((curDir + 3) % 4) as Dir;
      } else {
        cmds.push('ong()');
        curDir = ((curDir + 1) % 4) as Dir;
      }
    }
  };

  while (cx < width - 1) {
    const moveVert = rng() < 0.45 && cy > 0 && cy < height - 1;
    if (moveVert) {
      const stepY = rng() < 0.5 ? -1 : 1;
      const ny = cy + stepY;
      if (ny >= 0 && ny < height && !pathCells.has(posKey(cx, ny))) {
        turnTo(stepY < 0 ? 0 : 2);
        cmds.push('yur()');
        cy = ny;
        pathCells.add(posKey(cx, cy));
        continue;
      }
    }
    turnTo(1);
    cmds.push('yur()');
    cx += 1;
    pathCells.add(posKey(cx, cy));
  }

  const goal = { x: cx, y: cy };
  const walls: Array<[number, number]> = [];
  const coins: Array<[number, number]> = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const k = posKey(x, y);
      if (pathCells.has(k)) continue;
      if (rng() < 0.35) walls.push([x, y]);
    }
  }

  // Place 1 coin directly on a mid-path cell
  const pathArr = Array.from(pathCells).filter((k) => k !== posKey(start.x, start.y) && k !== posKey(goal.x, goal.y));
  if (pathArr.length > 0) {
    const pick = pathArr[Math.floor(pathArr.length / 2)]!;
    const [px, py] = pick.split(',').map(Number);
    if (px !== undefined && py !== undefined) coins.push([px, py]);
  }

  return {
    id: `gen-${orderNumber}`,
    order: orderNumber,
    title: `Tasodifiy labirint #${orderNumber}`,
    tier: 'qiyin',
    width,
    height,
    start,
    goal,
    walls,
    coins,
    parLines: cmds.length,
    allowRepeat: true,
    allowIf: true,
    isProcedural: true,
    hints: [
      'Avval boʻsh kataklar zanjirini koʻzdan kechiring.',
      'Toʻsiqqa duch kelganda chap() yoki ong() bilan buriling.',
      `Namuna yechim uzunligi: ${cmds.length} qator.`,
    ],
    referenceCode: cmds.join('\n'),
  };
}

export function blocksToCode(blocks: AlgoBlock[]): string {
  return serializeBlocksToAlgo(blocks);
}

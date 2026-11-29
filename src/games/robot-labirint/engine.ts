import { serializeBlocksToAlgo, traceAlgo, type AlgoBlock } from '@/engine/algo';
import { runPythonCode } from '@/engine/pythonInterpreter';
import type { DifficultyTier } from '@/content/types';
import { createSeededRng } from '../rng';

export type Dir = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export interface RobotPos {
  x: number;
  y: number;
  dir: Dir;
}

export interface RobotWorldInfo {
  world: 1 | 2 | 3 | 4 | 5 | 6;
  worldTitle: string;
}

export interface RobotLevel {
  id: string;
  order: number;
  world: 1 | 2 | 3 | 4 | 5 | 6;
  worldTitle: string;
  title: string;
  tier: DifficultyTier;
  skillId: string;
  width: number;
  height: number;
  start: RobotPos;
  goal: { x: number; y: number };
  walls: Array<[number, number]>;
  lamps: Array<[number, number]>;
  parts: Array<[number, number]>;
  door?: [number, number];
  parLines: number;
  allowRepeat: boolean;
  allowIf: boolean;
  allowFunction?: boolean;
  preferPython?: boolean;
  starterCode?: string;
  starterPython?: string;
  hints: [string, string, string];
  referenceCode: string;
  referencePython?: string;
  isProcedural?: boolean;
}

export interface RobotStepSnapshot {
  line: number;
  pos: RobotPos;
  litLamps: string[];
  pickedParts: string[];
  note: string;
  crashed: boolean;
}

export interface RobotRunResult {
  solved: boolean;
  crashed: boolean;
  error?: string;
  snapshots: RobotStepSnapshot[];
  finalPos: RobotPos;
  litLamps: number;
  totalLamps: number;
  pickedParts: number;
  totalParts: number;
  lineCount: number;
  parMet: boolean;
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

export function isPythonSyntax(source: string): boolean {
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  return lines.some(
    (l) =>
      /^(def|for|while|if|elif|else)\b.*:$/.test(l) ||
      /\b(move|turn_left|turn_right|toggle_lamp|pick_part|front_clear|lamp_here|part_here|range)\s*\(/.test(l)
  );
}

export function runRobotProgram(level: RobotLevel, source: string): RobotRunResult {
  const wallSet = new Set(level.walls.map(([wx, wy]) => posKey(wx, wy)));
  const lampSet = new Set(level.lamps.map(([lx, ly]) => posKey(lx, ly)));
  const partSet = new Set(level.parts.map(([px, py]) => posKey(px, py)));
  const doorKey = level.door ? posKey(level.door[0], level.door[1]) : null;

  const lit = new Set<string>();
  const picked = new Set<string>();

  const pos: RobotPos = { ...level.start };
  const snapshots: RobotStepSnapshot[] = [
    {
      line: 0,
      pos: { ...pos },
      litLamps: [],
      pickedParts: [],
      note: 'Boshlangʻich holat',
      crashed: false,
    },
  ];
  let crashed = false;
  let crashMsg: string | undefined;

  const isDoorLocked = () => doorKey !== null && picked.size < partSet.size;

  const isBlocked = (nx: number, ny: number): boolean => {
    if (nx < 0 || ny < 0 || nx >= level.width || ny >= level.height) return true;
    const k = posKey(nx, ny);
    if (wallSet.has(k)) return true;
    if (doorKey === k && isDoorLocked()) return true;
    return false;
  };

  const doMove = () => {
    if (crashed) return;
    const nx = pos.x + DX[pos.dir];
    const ny = pos.y + DY[pos.dir];
    const k = posKey(nx, ny);
    if (nx < 0 || ny < 0 || nx >= level.width || ny >= level.height || wallSet.has(k)) {
      crashed = true;
      crashMsg = 'Robot devorga yoki maydon chetiga urildi.';
      snapshots.push({
        line: snapshots.length,
        pos: { ...pos },
        litLamps: Array.from(lit),
        pickedParts: Array.from(picked),
        note: crashMsg,
        crashed: true,
      });
      return;
    }
    if (doorKey === k && isDoorLocked()) {
      crashed = true;
      crashMsg = 'Eshik yopiq — avval barcha detallarni yigʻing.';
      snapshots.push({
        line: snapshots.length,
        pos: { ...pos },
        litLamps: Array.from(lit),
        pickedParts: Array.from(picked),
        note: crashMsg,
        crashed: true,
      });
      return;
    }
    pos.x = nx;
    pos.y = ny;
    snapshots.push({
      line: snapshots.length,
      pos: { ...pos },
      litLamps: Array.from(lit),
      pickedParts: Array.from(picked),
      note: `Oldinga yurdi -> (${pos.x + 1}, ${pos.y + 1})`,
      crashed: false,
    });
  };

  const doTurnLeft = () => {
    if (crashed) return;
    pos.dir = ((pos.dir + 3) % 4) as Dir;
    snapshots.push({
      line: snapshots.length,
      pos: { ...pos },
      litLamps: Array.from(lit),
      pickedParts: Array.from(picked),
      note: 'Chapga burildi',
      crashed: false,
    });
  };

  const doTurnRight = () => {
    if (crashed) return;
    pos.dir = ((pos.dir + 1) % 4) as Dir;
    snapshots.push({
      line: snapshots.length,
      pos: { ...pos },
      litLamps: Array.from(lit),
      pickedParts: Array.from(picked),
      note: 'Oʻngga burildi',
      crashed: false,
    });
  };

  const doToggleLamp = () => {
    if (crashed) return;
    const k = posKey(pos.x, pos.y);
    if (lampSet.has(k)) {
      if (lit.has(k)) lit.delete(k);
      else lit.add(k);
    }
    snapshots.push({
      line: snapshots.length,
      pos: { ...pos },
      litLamps: Array.from(lit),
      pickedParts: Array.from(picked),
      note: lampSet.has(k) ? 'Chiroq yoqildi' : 'Bu katakda chiroq yoʻq',
      crashed: false,
    });
  };

  const doPickPart = () => {
    if (crashed) return;
    const k = posKey(pos.x, pos.y);
    if (partSet.has(k)) picked.add(k);
    snapshots.push({
      line: snapshots.length,
      pos: { ...pos },
      litLamps: Array.from(lit),
      pickedParts: Array.from(picked),
      note: partSet.has(k) ? 'Detal olindi' : 'Bu katakda detal yoʻq',
      crashed: false,
    });
  };

  const frontClear = () => !isBlocked(pos.x + DX[pos.dir], pos.y + DY[pos.dir]);
  const lampHere = () => {
    const k = posKey(pos.x, pos.y);
    return lampSet.has(k) && !lit.has(k);
  };
  const partHere = () => {
    const k = posKey(pos.x, pos.y);
    return partSet.has(k) && !picked.has(k);
  };

  let execOk = true;
  let execErr: string | undefined;

  if (isPythonSyntax(source)) {
    const pyRes = runPythonCode(source, {
      maxSteps: 900,
      envFunctions: {
        move: () => {
          doMove();
          return null;
        },
        yur: () => {
          doMove();
          return null;
        },
        turn_left: () => {
          doTurnLeft();
          return null;
        },
        chap: () => {
          doTurnLeft();
          return null;
        },
        turn_right: () => {
          doTurnRight();
          return null;
        },
        ong: () => {
          doTurnRight();
          return null;
        },
        toggle_lamp: () => {
          doToggleLamp();
          return null;
        },
        yoq: () => {
          doToggleLamp();
          return null;
        },
        pick_part: () => {
          doPickPart();
          return null;
        },
        ol: () => {
          doPickPart();
          return null;
        },
        front_clear: () => frontClear(),
        oldindaBosh: () => frontClear(),
        wall_ahead: () => !frontClear(),
        lamp_here: () => lampHere(),
        part_here: () => partHere(),
      },
    });
    execOk = pyRes.ok;
    execErr = pyRes.error ? `${pyRes.error.uzTitle}: ${pyRes.error.uzMessage}` : undefined;
  } else {
    const algoRes = traceAlgo(source, {
      maxSteps: 260,
      envFunctions: {
        oldindaBosh: frontClear,
        front_clear: frontClear,
        chiroqBormi: lampHere,
        detalBormi: partHere,
        yur: () => {
          doMove();
        },
        move: () => {
          doMove();
        },
        chap: () => {
          doTurnLeft();
        },
        turn_left: () => {
          doTurnLeft();
        },
        ong: () => {
          doTurnRight();
        },
        turn_right: () => {
          doTurnRight();
        },
        yoq: () => {
          doToggleLamp();
        },
        toggle_lamp: () => {
          doToggleLamp();
        },
        ol: () => {
          doPickPart();
        },
        pick_part: () => {
          doPickPart();
        },
      },
    });
    execOk = algoRes.ok;
    execErr = algoRes.error;
  }

  const reachedGoal = pos.x === level.goal.x && pos.y === level.goal.y;
  const allLamps = lit.size === lampSet.size;
  const allParts = picked.size === partSet.size;
  const solved = execOk && !crashed && reachedGoal && allLamps && allParts;
  const lineCount = countCodeLines(source);
  const parMet = solved && lineCount <= level.parLines;

  let error = execErr ?? crashMsg;
  if (execOk && !crashed) {
    if (!allParts) {
      error = `Barcha detallar olinmadi (${picked.size}/${partSet.size}). Kerakli katakda ol() ni ishlating.`;
    } else if (!allLamps) {
      error = `Barcha chiroqlar yoqilmadi (${lit.size}/${lampSet.size}). Chiroq ustida yoq() ni bosing.`;
    } else if (!reachedGoal) {
      error = 'Robot bayroqqacha yetib bormadi.';
    }
  }

  return {
    solved,
    crashed,
    error,
    snapshots,
    finalPos: pos,
    litLamps: lit.size,
    totalLamps: lampSet.size,
    pickedParts: picked.size,
    totalParts: partSet.size,
    lineCount,
    parMet,
  };
}

export function generateSeededMazeLevel(seed: string, orderNumber: number): RobotLevel {
  const rng = createSeededRng(seed);
  const width = 6;
  const height = 6;
  const startY = Math.floor(rng() * 4) + 1;
  const start: RobotPos = { x: 0, y: startY, dir: 1 };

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
  const lamps: Array<[number, number]> = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const k = posKey(x, y);
      if (pathCells.has(k)) continue;
      if (rng() < 0.35) walls.push([x, y]);
    }
  }

  const pathArr = Array.from(pathCells).filter((k) => k !== posKey(start.x, start.y) && k !== posKey(goal.x, goal.y));
  if (pathArr.length > 0) {
    const pick = pathArr[Math.floor(pathArr.length / 2)]!;
    const [px, py] = pick.split(',').map(Number);
    if (px !== undefined && py !== undefined) {
      lamps.push([px, py]);
      const idxInCmds = Math.max(0, Math.floor(cmds.length / 2));
      // Build exact replay with yoq() at lamp coordinate
      const replayCmds: string[] = [];
      let rx = start.x;
      let ry = start.y;
      let rd: Dir = start.dir;
      let toggled = false;
      for (const c of cmds) {
        replayCmds.push(c);
        if (c === 'chap()') rd = ((rd + 3) % 4) as Dir;
        else if (c === 'ong()') rd = ((rd + 1) % 4) as Dir;
        else if (c === 'yur()') {
          rx += DX[rd];
          ry += DY[rd];
          if (!toggled && rx === px && ry === py) {
            replayCmds.push('yoq()');
            toggled = true;
          }
        }
      }
      void idxInCmds;
      cmds.splice(0, cmds.length, ...replayCmds);
    }
  }

  return {
    id: `gen-${orderNumber}`,
    order: orderNumber,
    world: 6,
    worldTitle: '6-dunyo · Yoʻl topish',
    title: `Kunlik labirint #${orderNumber}`,
    tier: 'qiyin',
    skillId: 'robot-pathfinding',
    width,
    height,
    start,
    goal,
    walls,
    lamps,
    parts: [],
    parLines: cmds.length,
    allowRepeat: true,
    allowIf: true,
    allowFunction: true,
    hints: [
      'Avval chiroq joylashgan katakgacha boruvchi yoʻlni aniqlang.',
      'Chiroq ustida yoq() buyrugʻini ishlatishni unutmang.',
      `Qisqa yoʻl taxminan ${cmds.length} qator buyruqdan iborat.`,
    ],
    referenceCode: cmds.join('\n'),
  };
}

export function blocksToCode(blocks: AlgoBlock[]): string {
  return serializeBlocksToAlgo(blocks);
}

// What World Workshop shows of a mission, as plain numbers: which level stands there, who runs on
// it, where each runner is at a moment, and where the camera stands. The still picture
// (components/games/workshop/workshop-picture.tsx) and the 3D scene
// (components/three/workshop-scene.tsx) read the same, so the scene takes over without a jump.

import type {
  CollidersMission,
  FormulaMission,
  LoopMission,
  OrderMission,
  PipelineStage,
  PlaceMission,
  Piece,
  Rules,
  Settings,
  StepMission,
  TuneMission,
  WorkshopLevel,
} from "@/content/workshop-schema";
import { curveLevel } from "@/lib/games/workshop/bots";
import { type Chase, type Pose, chaseOf } from "@/lib/games/workshop/camera";
import { checkColliders, collidersLevel, ledgeLevel } from "@/lib/games/workshop/check";
import {
  type Frame,
  type Live,
  type Run,
  replay,
  simulate,
  withPieces,
} from "@/lib/games/workshop/engine";
import {
  type PipelineFrame,
  STEP,
  type TraceRun,
  pipelineOutcome,
  traceOf,
} from "@/lib/games/workshop/loop";
import type { runnerPaints } from "@/lib/games/workshop/models";

type Runner = keyof typeof runnerPaints;

export type Actor = {
  readonly frames: readonly Frame[];
  readonly runner: Runner;
  // Which of the lanes side by side it runs in: metres towards the viewer.
  readonly lane: number;
  // The coins it takes, and when.
  readonly coins?: readonly { index: number; t: number }[];
};

export type Show = {
  readonly level: WorkshopLevel;
  readonly actors: readonly Actor[];
  // How many seconds of the game pass in one of watching.
  readonly speed: number;
  readonly enemySpeed: number;
  // How many of the level's sections begin with a checkpoint.
  readonly checkpoints: number;
  // The learner's own camera (workshop-camera), in place of the one that frames the level.
  readonly lens?: Chase;
  // Shows the whole level at once, however wide: the editor's view.
  readonly isWhole?: boolean;
  // A key that is pressed at `at` seconds, hanging over x.
  readonly cue?: { readonly x: number; readonly at: number };
};

export const lengthOfShow = ({ actors }: Show): number =>
  Math.max(0, ...actors.map(({ frames }) => frames.at(-1)?.t ?? 0));

// A runner that only stands at `at`.
const standing = (at: { x: number; y: number }, runner: Runner = "hero", lane = 0): Actor => ({
  frames: [{ t: 0, x: at.x, y: at.y, vx: 0, vy: 0, onGround: true }],
  runner,
  lane,
});

const actorOf = (run: Run, runner: Runner = "hero", lane = 0): Actor => ({
  frames: run.frames,
  runner,
  lane,
  coins: run.coins,
});

const show = (level: WorkshopLevel, rest: Partial<Show> = {}): Show => ({
  level,
  actors: [standing(level.start)],
  speed: 1,
  enemySpeed: 1,
  checkpoints: 0,
  ...rest,
});

// ---------------------------------------------------------------------------------------------
// The missions.

// Ten bots side by side on a deck, the nearest in front.
const laneOf = (index: number, count: number) =>
  count < 2 ? 0 : -0.75 + (1.5 * index) / (count - 1);

const CROWD_RUNNERS: readonly Runner[] = [
  "novice",
  "novice",
  "novice",
  "player",
  "player",
  "expert",
];

// A slider mission: the ghost's run by the settings as they are (`runs` from a check the page has
// just made itself), or the bots of the last check.
export function tuneShow(
  mission: TuneMission,
  settings: Settings,
  rules: Rules,
  runs: readonly Run[] | undefined,
): Show {
  const knobs = { ...mission.starter, ...settings };
  if (mission.bots !== undefined) {
    return show(curveLevel(knobs, rules), {
      enemySpeed: knobs.enemySpeed ?? 1,
      checkpoints: knobs.checkpoints ?? 0,
      ...(runs
        ? {
            speed: 1.6,
            actors: runs.map((run, index) =>
              actorOf(run, CROWD_RUNNERS[index] ?? "player", laneOf(index, runs.length)),
            ),
          }
        : {}),
    });
  }
  if (mission.humans !== undefined) {
    return show(
      mission.level,
      runs
        ? {
            speed: 1.5,
            actors: runs.map((run, index) =>
              index < (mission.humans?.count ?? 0)
                ? actorOf(run, "player", laneOf(index, runs.length))
                : actorOf(run, "walker", 0.85),
            ),
          }
        : {},
    );
  }

  return show(mission.level, {
    actors: runs?.map((run) => actorOf(run)) ?? [standing(mission.level.start)],
    ...(mission.script ? { lens: chaseOf(knobs) } : {}),
  });
}

// workshop-formula: the three ledges side by side, a robot at the foot of each.
const LEDGE_STEP = 3.9;
const LEDGE_FROM = 3.5;
const LEDGE_TO = 6.6;
const LEDGE_SECONDS = 2.4;

export function formulaShow(mission: FormulaMission, runs: readonly Run[] | undefined): Show {
  const heights = mission.goals.flatMap((goal) => (goal.kind === "ledges" ? goal.heights : []));
  const solids = heights.flatMap((height, index) => {
    const shift = index * LEDGE_STEP - LEDGE_FROM;

    return ledgeLevel(height).solids.map(({ mesh }) => ({
      mesh: {
        ...mesh,
        left: Math.max(mesh.left, LEDGE_FROM) + shift,
        right: Math.min(mesh.right, LEDGE_TO) + shift,
      },
    }));
  });
  const level: WorkshopLevel = {
    width: heights.length * LEDGE_STEP - (LEDGE_STEP - (LEDGE_TO - LEDGE_FROM)),
    height: 8,
    solids,
    start: { x: ledgeLevel(1).start.x - LEDGE_FROM, y: 0 },
    goal: { solid: solids.length - 1, left: -Infinity, right: Infinity, rest: false },
  };

  return show(level, {
    speed: 0.6,
    actors: heights.map((_, index) => {
      const shift = index * LEDGE_STEP - LEDGE_FROM;
      const run = runs?.at(index);
      if (!run) return standing({ x: level.start.x + index * LEDGE_STEP, y: 0 });

      return {
        ...actorOf(run),
        frames: run.frames
          .filter(({ t }) => t <= LEDGE_SECONDS)
          .map((frame) => ({ ...frame, x: frame.x + shift })),
      };
    }),
  });
}

const RATE_RUNNERS: readonly Runner[] = ["slow", "hero", "fast"];

// workshop-delta and workshop-engine-bug: a robot per rate, side by side on the one course.
export function stepShow(mission: StepMission, runs: readonly Run[] | undefined): Show {
  const several = mission.rates.length > 1;
  const look = (index: number): [Runner, number] =>
    several ? [RATE_RUNNERS[index] ?? "hero", (index - 1) * 0.62] : ["hero", 0];

  return show(mission.level, {
    actors: mission.rates.map((_, index) => {
      const run = runs?.at(index);

      return run ? actorOf(run, ...look(index)) : standing(mission.level.start, ...look(index));
    }),
  });
}

// workshop-loop-order: on the left a key is pressed, on the right the robot falls onto a thin
// plank; both as the learner's order of the four blocks draws them. The fall is shown from where it
// comes into view, slowly enough to see a single frame go wrong.
const DROP_FROM = 4.6;
const KEY_AT = 10;
const FALL_X = 8.6;

export function orderShow(mission: OrderMission, order: readonly PipelineStage[]): Show {
  const { keyFrames, dropFrames } = pipelineOutcome(order, mission.drop, mission.plank);
  const toFrames = (frames: readonly PipelineFrame[], x: number): Frame[] => {
    const first = frames.at(0)?.tick ?? 0;

    return frames.map((frame, index) => {
      const before = frames.at(Math.max(0, index - 1)) ?? frame;

      return {
        t: (frame.tick - first) * STEP,
        x: x + frame.x,
        y: frame.y,
        vx: (frame.x - before.x) / STEP,
        vy: (frame.y - before.y) / STEP,
        onGround: frame.y <= 0,
      };
    });
  };
  const level: WorkshopLevel = {
    width: 11.4,
    height: 6,
    solids: [
      { mesh: { left: 0, right: 5.4, bottom: -1, top: 0 } },
      { mesh: { left: 7, right: 10.2, bottom: -mission.plank, top: 0 } },
    ],
    start: { x: 1.2, y: 0 },
    goal: { solid: 1, left: -Infinity, right: Infinity, rest: false },
  };
  const seen = dropFrames.findIndex(({ y }) => y < DROP_FROM);

  return show(level, {
    speed: 0.3,
    cue: { x: 1.2, at: KEY_AT * STEP },
    actors: [
      { frames: toFrames(keyFrames, level.start.x), runner: "hero", lane: 0 },
      {
        frames: toFrames(dropFrames.slice(Math.max(0, seen), seen + 75), FALL_X),
        runner: "fast",
        lane: 0,
      },
    ],
  });
}

// workshop-fixed-step: the same six seconds lived through at three frame rates, side by side. Each
// robot is as far along as its game has ticked, so a game that counts frames and not time leaves
// its robot behind, or far ahead of the line.
const METRES_A_TICK = 12 / 360;
const LOOP_EVERY = 50;
const LOOP_JUMP = 6;

export function loopShow(mission: LoopMission, traces: readonly TraceRun[] | undefined): Show {
  const level: WorkshopLevel = {
    width: 15,
    height: 6,
    solids: [{ mesh: { left: 0, right: 15, bottom: -1, top: 0 } }],
    start: { x: 1, y: 0 },
    goal: { solid: 0, left: 12.6, right: 13.4, rest: false },
  };
  const at = (ticks: number) => {
    // The game's own hop (lib/games/workshop/loop.ts), by the ticks since the last one began.
    const air = (ticks % LOOP_EVERY) * STEP;
    const y = Math.max(0, LOOP_JUMP * air - 4.9 * air * air) * 0.7;

    return { x: Math.min(level.width - 0.4, level.start.x + ticks * METRES_A_TICK), y };
  };

  return show(level, {
    speed: 1.2,
    actors: mission.traces.map((spec, index) => {
      const lane = (index - 1) * 0.62;
      const runner = RATE_RUNNERS[index] ?? "hero";
      const run = traces?.at(index);
      if (!run) return standing(level.start, runner, lane);
      const frames: Frame[] = [];
      let ticks = 0;
      let t = 0;
      traceOf(spec).forEach((elapsed, frame) => {
        t += elapsed;
        ticks += run.steps[frame] ?? 0;
        const { x, y } = at(ticks);
        frames.push({ t, x, y, vx: x < level.width - 0.4 ? 2 : 0, vy: 0, onGround: y <= 0 });
      });

      return {
        frames: [{ t: 0, ...level.start, vx: 0, vy: 0, onGround: true }, ...frames],
        runner,
        lane,
      };
    }),
  });
}

// workshop-rewards: the level with the coins placed, and the bot that follows them.
export function placeShow(
  mission: PlaceMission,
  pieces: readonly Piece[],
  runs: readonly Run[] | undefined,
): Show {
  const level = withPieces(mission.level, pieces);

  return show(level, {
    isWhole: true,
    speed: 1.4,
    // The search records no frames: its way is played again for the eye.
    actors: runs?.map((run) => ({
      ...replayOf(level, mission.rules, run.script),
      runner: "expert" as const,
    })) ?? [standing(mission.level.start)],
  });
}

// workshop-colliders: the ghost on the level as the learner has mended it.
export function collidersShow(mission: CollidersMission, draft: CollidersMission["starter"]): Show {
  const { runs } = checkColliders(mission, draft);

  return show(collidersLevel(mission, draft), {
    isWhole: true,
    speed: 1.4,
    actors: runs.map((run) => actorOf(run)),
  });
}

// A game the learner built on the boss's deck, with its best run so far, if there is one.
export const deckShow = (level: WorkshopLevel, rest: Partial<Show> = {}): Show =>
  show(level, { isWhole: true, ...rest });

// workshop-shader: the ground before the portal, where the robot runs up and waits. Nothing here is
// judged: the portal is.
export function shaderShow(): Show {
  const level: WorkshopLevel = {
    width: 10,
    height: 6,
    solids: [{ mesh: { left: 0, right: 10, bottom: 0, top: 1 } }],
    start: { x: 0.9, y: 1 },
    goal: { solid: 0, left: 8, right: 9.6, rest: true },
  };
  const right = { left: false, right: true, jump: false };
  const still = { ...right, right: false };
  const script = [
    { tick: 30, keys: right },
    { tick: 62, keys: { ...right, jump: true } },
    { tick: 80, keys: right },
    { tick: 122, keys: still },
  ];

  const rules = { gravity: 9.8, jump: 5, run: 5, friction: 8, coyote: 0.1, buffer: 0.1 };

  return show(level, { actors: [replayOf(level, rules, script)] });
}

// A run played again from its script.
export const replayOf = (level: WorkshopLevel, rules: Rules, script: Run["script"]): Actor =>
  actorOf(simulate(level, rules, replay(script), { maxSeconds: 120 }));

// ---------------------------------------------------------------------------------------------
// A moment.

export type Moment = Omit<Frame, "t">;

// Further than this between two frames is a new start after a death, not a move.
const LEAP = 1.2;

// Where a runner is at `t`, between its two nearest frames.
function momentAt(frames: readonly Frame[], t: number): Moment {
  const last = frames.at(-1);
  if (!last) return { x: 0, y: 0, vx: 0, vy: 0, onGround: true };
  if (t >= last.t) return last;
  let low = 0;
  let high = frames.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((frames[middle]?.t ?? 0) <= t) low = middle;
    else high = middle;
  }
  const from = frames[low] ?? last;
  const to = frames[high] ?? last;
  if (Math.hypot(to.x - from.x, to.y - from.y) > LEAP || to.t <= from.t) return from;
  const share = Math.max(0, Math.min(1, (t - from.t) / (to.t - from.t)));

  return {
    ...from,
    x: from.x + (to.x - from.x) * share,
    y: from.y + (to.y - from.y) * share,
    ...(from.crates && to.crates
      ? {
          crates: from.crates.map((crate, index) => ({
            x: crate.x + ((to.crates?.[index]?.x ?? crate.x) - crate.x) * share,
            y: crate.y + ((to.crates?.[index]?.y ?? crate.y) - crate.y) * share,
          })),
        }
      : {}),
  };
}

// What the stage shows now. The page's player moves it and the scene reads it in every frame, so a
// run plays without rendering React sixty times a second.
export type StageClock = {
  // The moment of the show, in seconds of the game.
  t: number;
  // Above 0 the game stutters: each picture of it stays this many seconds.
  hold: number;
  // The run a person is playing, in place of the show's runners.
  live: { readonly state: Live; t: number; before: { x: number; y: number }; share: number } | null;
};

export const newStageClock = (): StageClock => ({ t: 0, hold: 0, live: null });

export function timeOfStage({ t, hold, live }: StageClock): number {
  if (live) return live.t;

  return hold > 0 ? Math.floor(t / hold) * hold : t;
}

// Where the runner `index` is now: the person's own robot, when one plays.
export function momentOfStage(shown: Show, clock: StageClock, index: number): Moment {
  const { live } = clock;
  if (!live) return momentAt(shown.actors[index]?.frames ?? [], timeOfStage(clock));
  const { body } = live.state;
  const isLeap = Math.hypot(body.x - live.before.x, body.y - live.before.y) > LEAP;
  const share = isLeap ? 1 : live.share;

  return {
    x: live.before.x + (body.x - live.before.x) * share,
    y: live.before.y + (body.y - live.before.y) * share,
    vx: body.vx,
    vy: body.vy,
    onGround: body.onGround,
  };
}

// The path of a runner as dots, one about every `gap` metres.
export function trailOf(frames: readonly Frame[], gap = 0.34, most = 220): Frame[] {
  const dots: Frame[] = [];
  let before: Frame | undefined;
  for (const frame of frames) {
    if (before && Math.hypot(frame.x - before.x, frame.y - before.y) < gap) continue;
    dots.push(frame);
    before = frame;
    if (dots.length >= most) break;
  }

  return dots;
}

// ---------------------------------------------------------------------------------------------
// The camera that frames a level: in front of it, a little above and to the left.

const FOV = 28;
const PITCH = 0.2;
const YAW = -0.14;
// What is kept free over the highest thing (a jump) and under the ground (its rock).
const OVER = 2.4;
const UNDER = 2.1;
const WIDEST = 26;

function topOfLevel(level: WorkshopLevel): number {
  return Math.max(
    level.start.y,
    level.exit?.top ?? 0,
    ...level.solids.map(({ mesh }) => mesh.top),
    ...(level.coins ?? []).map(({ y }) => y),
  );
}

// How wide the camera looks on a screen `aspect` times as wide as it is high. A person who plays a
// long level is followed up close, even where the show stands back to show all of it.
function widthOfView({ level, isWhole = false }: Show, aspect: number, isLive = false): number {
  if (isLive && level.width > 18) return 16;
  const tall = (topOfLevel(level) + OVER + UNDER) * aspect;
  if (isWhole) return Math.max(level.width + 2, tall);
  const wide = level.width <= 18 ? level.width + 2 : 16;

  return Math.min(WIDEST, Math.max(wide, Math.min(tall, WIDEST)));
}

// The camera while the runner it follows is at `x`: it goes along a level that is wider than it
// sees, and stands before one that is not.
export function watchPose(shown: Show, x: number, aspect: number, isLive = false): Pose {
  const { level } = shown;
  const width = widthOfView(shown, aspect, isLive);
  const height = width / aspect;
  const half = width / 2;
  const middle =
    level.width + 2 <= width
      ? level.width / 2
      : Math.max(half - 1, Math.min(level.width + 1 - half, x + width * 0.14));
  const across = isLive && level.width > 18 ? height / 2 - UNDER + 1 : 0;
  // On a screen taller than wide (the tour on a phone) the level stands in the middle of it, clear of
  // what is written below; on a wide one it stands near the bottom, with sky over it.
  const middleOfLevel = topOfLevel(level) / 2;
  const up = aspect < 1 ? middleOfLevel : Math.max(across, height / 2 - UNDER, middleOfLevel);
  const target = [middle, up, 0] as const;
  const away = half / (Math.tan((FOV * Math.PI) / 360) * aspect);

  return {
    position: [
      target[0] + Math.sin(YAW) * Math.cos(PITCH) * away,
      target[1] + Math.sin(PITCH) * away,
      Math.cos(YAW) * Math.cos(PITCH) * away,
    ],
    target,
    up: [0, 1, 0],
    fov: FOV,
    aspect,
    near: 0.5,
    far: 200,
  };
}

// How many of the runners before `index` stand where it does: their names are stacked over it, one
// above another, so that each can be read.
export const stackOf = (places: readonly { x: number; y: number }[], index: number): number =>
  places
    .slice(0, index)
    .filter(
      ({ x, y }) =>
        Math.abs(x - (places[index]?.x ?? 0)) < 1.4 && Math.abs(y - (places[index]?.y ?? 0)) < 1,
    ).length;

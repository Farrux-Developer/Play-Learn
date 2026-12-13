// The Game Design station's players (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// sections 3 and 4): seeded bots that play a level through the engine, as drivers.
//
// - `human` (workshop-feel): means to jump at each edge, but its press comes after a reaction,
//   less an anticipation, plus a small error, all from its seed. A press before the hero lands is
//   lost without a jump buffer, a press after the edge without coyote time.
// - `pitWalker` (workshop-feel): runs off the cheat pit's edge and presses jump on the last tick
//   that coyote time allows, the cheat that a too long coyote time lets through.
// - `skilled` (workshop-difficulty): a novice, a player or an expert. It aims each jump over a gap
//   at the middle of the stretch it can jump from, and over an enemy it has seen at the moment
//   that puts the top of its jump over the enemy, never sooner than its reaction allows; each
//   press is off by an error that grows with less skill.
//
// Pure and deterministic: the same seed plays the same game everywhere.

import {
  type BotTeam,
  type Keys,
  type Rules,
  type Settings,
  type Solid,
  type WorkshopLevel,
  botSkills,
} from "@/content/workshop-schema";
import {
  type Death,
  type Drive,
  ENEMY_HALF_WIDTH,
  ENEMY_HEIGHT,
  HALF_WIDTH,
  type Options,
  type Run,
  colliderOf,
  enemyAt,
  reachedGoal,
  simulate,
} from "@/lib/games/workshop/engine";
import { between, mulberry32 } from "@/lib/games/workshop/random";

type BotSkill = (typeof botSkills)[number];

const EPSILON = 1e-6;

// An edge to jump from: the solid's left and right sides and its top.
export type JumpPoint = { left: number; edge: number; top: number };

// Where a level asks for a jump: the right side of every solid that the ground does not go on
// from, in order from the left. Solids above the level's height (none, usually) are left out.
export function jumpPointsOf(level: WorkshopLevel): JumpPoint[] {
  const boxes = level.solids.map(colliderOf);

  return boxes
    .filter(
      (box) =>
        box.top <= level.height &&
        !boxes.some(
          (other) =>
            other !== box &&
            Math.abs(other.top - box.top) < EPSILON &&
            other.left <= box.right + EPSILON &&
            other.right > box.right + EPSILON,
        ),
    )
    .map((box) => ({ left: box.left, edge: box.right, top: box.top }))
    .sort((a, b) => a.edge - b.edge);
}

// The first solid that starts beyond `edge`: where a jump from it lands.
function landingAfter(level: WorkshopLevel, edge: number) {
  return level.solids
    .map(colliderOf)
    .filter((box) => box.left > edge + EPSILON && box.top <= level.height)
    .sort((a, b) => a.left - b.left)
    .at(0);
}

// How long a jump at `rules` takes to come down to `rise` metres above where it left; NaN when it
// never gets that high.
export function flightTime(rules: Rules, rise: number): number {
  const reach = rules.jump * rules.jump - 2 * rules.gravity * rise;
  if (reach < 0) return NaN;

  return (rules.jump + Math.sqrt(reach)) / rules.gravity;
}

const pressed: Keys = { left: false, right: true, jump: true };
const running: Keys = { left: false, right: true, jump: false };
const idle: Keys = { left: false, right: false, jump: false };

// ---------------------------------------------------------------------------------------------
// The humans of workshop-feel.

export type Human = {
  seed: number;
  // Seconds: how long it takes to react, how far ahead it guesses, and how far a press may be off.
  reaction: number;
  anticipation: number;
  error: number;
};

export const HUMAN_REACTION = [0.08, 0.14] as const;
export const HUMAN_ANTICIPATION = [0, 0.12] as const;
const HUMAN_ERROR = 0.02;

export function humansOf(seed: number, count: number): Human[] {
  const next = mulberry32(seed);

  return Array.from({ length: count }, () => ({
    seed: Math.floor(next() * 2 ** 31),
    reaction: between(next, ...HUMAN_REACTION),
    anticipation: between(next, ...HUMAN_ANTICIPATION),
    error: HUMAN_ERROR,
  }));
}

// A human as a driver. It holds "run" throughout and means to jump as the hero reaches each edge.
// It sees that moment coming `anticipation` early, by the hero's speed, and presses `reaction`
// after it sees it, plus or minus its error: in the air, if the hero lands late on a narrow ledge.
// At a step up, a wall stops the hero short of the edge; standing there is the moment too, and it
// presses again each time it finds itself there.
export function human(bot: Human, points: readonly JumpPoint[], rules: Rules): Drive {
  return (rate) => {
    const next = mulberry32(bot.seed);
    let point = 0;
    let seen = -1;
    let pressAt: number | null = null;

    return {
      keys: (view) => {
        while (point < points.length && view.x > (points[point]?.edge ?? 0) + EPSILON) point += 1;
        if (pressAt !== null && view.tick >= pressAt) {
          pressAt = null;
          return pressed;
        }
        const target = points.at(point);
        if (pressAt === null && target !== undefined) {
          const coming = seen < point && view.x + rules.run * bot.anticipation >= target.edge;
          const blocked =
            view.onGround &&
            Math.abs(view.vx) < EPSILON &&
            view.x >= target.edge - HALF_WIDTH - EPSILON;
          if (coming || blocked) {
            seen = point;
            const delay = bot.reaction + bot.error * (2 * next() - 1);
            pressAt = view.tick + Math.max(0, Math.round(delay * rate));
          }
        }

        return running;
      },
      idle: () => false,
    };
  };
}

// The cheat pit's walker: it runs off `edge` and presses jump on the last tick that the rules'
// coyote time allows, or, with none, on its last tick on the ground.
export function pitWalker(edge: number, rules: Rules): Drive {
  return (rate) => {
    const allowed = Math.floor(rules.coyote * rate + EPSILON);
    let airborne = 0;
    let done = false;

    return {
      keys: (view) => {
        airborne = view.onGround ? 0 : airborne + 1;
        const last =
          allowed === 0
            ? view.onGround && view.x + rules.run / rate - HALF_WIDTH >= edge - EPSILON
            : airborne === allowed;
        if (!done && view.x > edge - 1 && last) {
          done = true;
          return pressed;
        }

        return running;
      },
      idle: () => false,
    };
  };
}

type Pit = { start: { x: number; y: number }; edge: number; far: number };

// The walker's run at the cheat pit: it gets over when it lands on solid `far`.
export function walkPit(level: WorkshopLevel, rules: Rules, pit: Pit, frames = false): Run {
  return simulate(
    {
      ...level,
      start: pit.start,
      goal: { solid: pit.far, left: -Infinity, right: Infinity, rest: false },
    },
    rules,
    pitWalker(pit.edge, rules),
    { frames, maxSeconds: 5 },
  );
}

export const crossesPit = (level: WorkshopLevel, rules: Rules, pit: Pit): boolean =>
  walkPit(level, rules, pit).ending === "reached";

// ---------------------------------------------------------------------------------------------
// The skilled bots of workshop-difficulty.

// Reaction and timing error by skill, in seconds. A press is off by up to `error` either way, more
// often a little than a lot (the sum of two even draws).
export const SKILLS: Readonly<
  Record<BotSkill, { reaction: readonly [number, number]; error: number }>
> = {
  novice: { reaction: [0.2, 0.3], error: 0.4 },
  player: { reaction: [0.14, 0.2], error: 0.25 },
  expert: { reaction: [0.08, 0.12], error: 0.1 },
};

// How far ahead a bot sees an enemy coming, in metres, and how far ahead it looks for a meeting,
// in seconds.
const SIGHT = 4;
const LOOK_AHEAD = 2;
// How high above an enemy the hero's feet must pass.
const CLEARANCE = 0.1;

export type Skilled = { seed: number; skill: BotSkill; reaction: number; error: number };

export function teamOf(team: BotTeam): Skilled[] {
  const next = mulberry32(team.seed);

  return team.teams.flatMap(({ skill, count }) =>
    Array.from({ length: count }, () => ({
      seed: Math.floor(next() * 2 ** 31),
      skill,
      reaction: between(next, ...SKILLS[skill].reaction),
      error: SKILLS[skill].error,
    })),
  );
}

// When, after a jump at `rules`, the hero's feet are above `height`: from `rise` to `fall` s.
function airborneAbove(rules: Rules, height: number) {
  const reach = rules.jump * rules.jump - 2 * rules.gravity * height;
  if (reach < 0) return null;
  const root = Math.sqrt(reach);

  return { rise: (rules.jump - root) / rules.gravity, fall: (rules.jump + root) / rules.gravity };
}

type Enemy = NonNullable<WorkshopLevel["enemies"]>[number];

// When an enemy and the hero, running at `run` from `x` at `t`, would touch, in seconds from `t`:
// the first stretch of the next LOOK_AHEAD seconds, stepped at `rate`.
function meetingOf(enemy: Enemy, speed: number, x: number, t: number, run: number, rate: number) {
  const reach = HALF_WIDTH + ENEMY_HALF_WIDTH;
  let from: number | null = null;
  for (let step = 0; step <= LOOK_AHEAD * rate; step++) {
    const after = step / rate;
    const touching = Math.abs(x + run * after - enemyAt(enemy, speed, t + after)) < reach;
    if (touching && from === null) from = after;
    if (!touching && from !== null) return { from, to: after };
  }

  return from === null ? null : { from, to: LOOK_AHEAD };
}

// A skilled bot as a driver. It holds "run", except while an enemy in sight walks away from it:
// then it waits for the enemy to turn. A gap it jumps from the middle of the stretch from which the
// jump lands, off by its error. An enemy coming at it, it jumps so that its feet are above the
// enemy for the whole meeting, from the middle of the moments that do so, but never sooner than its
// reaction after it saw the enemy; off by its error too.
function skilled(bot: Skilled, level: WorkshopLevel, rules: Rules, enemySpeed: number): Drive {
  const points = jumpPointsOf(level);
  const aims = points.map((point) => {
    const landing = landingAfter(level, point.edge);
    const latest = point.edge + HALF_WIDTH;
    if (landing === undefined) return point.edge;
    const flight = flightTime(rules, landing.top - point.top);
    if (!Number.isFinite(flight)) return point.edge;
    const earliest = Math.max(point.left, landing.left - HALF_WIDTH - rules.run * flight);

    return (Math.min(earliest, latest) + latest) / 2;
  });
  const over = airborneAbove(rules, ENEMY_HEIGHT + CLEARANCE);
  const enemies = level.enemies ?? [];

  return (rate) => {
    const next = mulberry32(bot.seed);
    const offBy = () => bot.error * (next() + next() - 1);
    let deaths = 0;
    let point = 0;
    let aim: number | null = null;
    // The enemy it has planned a jump over, and the tick of the press.
    let planned: number | null = null;
    let pressAt: number | null = null;

    return {
      keys: (view) => {
        if (view.deaths !== deaths) {
          deaths = view.deaths;
          point = 0;
          aim = null;
          planned = null;
          pressAt = null;
        }
        while (point < points.length && view.x > (points[point]?.edge ?? 0) + HALF_WIDTH) {
          point += 1;
          aim = null;
        }
        if (pressAt !== null) {
          if (view.tick < pressAt) return running;
          pressAt = null;
          return pressed;
        }
        // The nearest enemy ahead, in sight, on the hero's ground.
        let near: number | null = null;
        let nearest = Infinity;
        for (const [index, enemy] of enemies.entries()) {
          const ahead = enemyAt(enemy, enemySpeed, view.t) - view.x;
          if (ahead <= 0 || ahead > SIGHT || Math.abs(enemy.y - view.y) > 0.5) continue;
          if (ahead < nearest) {
            nearest = ahead;
            near = index;
          }
        }
        const enemy = near === null ? undefined : enemies.at(near);
        if (near !== null && enemy !== undefined && near !== planned && view.onGround && over) {
          const now = enemyAt(enemy, enemySpeed, view.t);
          if (enemyAt(enemy, enemySpeed, view.t + 1 / rate) > now) return idle;
          const meeting = meetingOf(enemy, enemySpeed, view.x, view.t, rules.run, rate);
          if (meeting !== null) {
            planned = near;
            const earliest = meeting.to - over.fall;
            const latest = meeting.from - over.rise;
            const wait = Math.max(bot.reaction, (earliest + latest) / 2) + offBy();
            pressAt = view.tick + Math.max(0, Math.round(wait * rate));
            if (pressAt > view.tick) return running;
            pressAt = null;
            return pressed;
          }
        }
        // A gap: press once standing at the aim.
        const edge = points.at(point);
        if (edge !== undefined) {
          aim ??= (aims[point] ?? edge.edge) + rules.run * offBy();
          if (view.onGround && view.x >= aim) {
            point += 1;
            aim = null;
            return pressed;
          }
        }

        return running;
      },
      idle: () => false,
    };
  };
}

// What one bot did on a level.
export type BotRun = { skill: BotSkill; finished: boolean; deaths: Death[]; run: Run };

// Plays `level` with every bot of `team`, with `lives` each.
export function sweep(
  level: WorkshopLevel,
  rules: Rules,
  team: BotTeam,
  options: Pick<Options, "lives" | "checkpoints" | "enemySpeed" | "maxSeconds"> = {},
): BotRun[] {
  return teamOf(team).map((bot) => {
    const run = simulate(level, rules, skilled(bot, level, rules, options.enemySpeed ?? 1), {
      ...options,
      frames: false,
    });

    return { skill: bot.skill, finished: reachedGoal(level, run), deaths: run.deaths, run };
  });
}

// The bots of a sweep that the Game view shows, every moment of them kept: the first few of each
// skill. Playing them again costs a fraction of the sweep.
const CROWD: Readonly<Record<BotSkill, number>> = { novice: 3, player: 2, expert: 1 };

export function crowdOf(
  level: WorkshopLevel,
  rules: Rules,
  team: BotTeam,
  options: Pick<Options, "lives" | "checkpoints" | "enemySpeed" | "maxSeconds"> = {},
): BotRun[] {
  const bots = teamOf(team);

  return botSkills.flatMap((skill) =>
    bots
      .filter((bot) => bot.skill === skill)
      .slice(0, CROWD[skill])
      .map((bot) => {
        const run = simulate(
          level,
          rules,
          skilled(bot, level, rules, options.enemySpeed ?? 1),
          options,
        );

        return { skill, finished: reachedGoal(level, run), deaths: run.deaths, run };
      }),
  );
}

// The share of the bots of `skill` that finished, in per cent.
export function finishedShare(runs: readonly BotRun[], skill: BotSkill): number {
  const own = runs.filter((run) => run.skill === skill);

  return own.length === 0 ? 0 : (100 * own.filter((run) => run.finished).length) / own.length;
}

// How many times the bots of `skill` died, on average.
export function meanDeaths(runs: readonly BotRun[], skill: BotSkill): number {
  const own = runs.filter((run) => run.skill === skill);

  return own.length === 0 ? 0 : own.reduce((sum, run) => sum + run.deaths.length, 0) / own.length;
}

// Every bot's deaths, counted by the section they happened in (`sections` + 1 sections).
export function deathsBySection(runs: readonly BotRun[], sections: number): number[] {
  const counts = Array.from({ length: sections }, () => 0);
  for (const run of runs) {
    for (const death of run.deaths) {
      counts[Math.min(death.section, sections - 1)] =
        (counts[Math.min(death.section, sections - 1)] ?? 0) + 1;
    }
  }

  return counts;
}

// The level of workshop-difficulty, built from the sliders and the rules: four sections, each a
// long platform with an enemy walking on it, then two gaps of the section’s width between short
// platforms, and the goal at the end. A section begins at the left of its long platform
// (`sections`), where its checkpoint stands. Each enemy is turning back at the far end of its walk
// when a hero that has run without stopping reaches its section, so every section’s first meeting
// is the same, and the gaps make the difference.
const SECTION_PLATFORM = 8;
const SECTION_STEP = 3;
const PATROL = { from: 3.5, to: 5.5 };

export function curveLevel(settings: Settings, rules: Rules): WorkshopLevel {
  const gaps = [settings.gap1, settings.gap2, settings.gap3, settings.gap4].map((gap) => gap ?? 2);
  const speed = settings.enemySpeed ?? 1;
  const start = { x: 1, y: 0 };
  const solids: Solid[] = [];
  const enemies: Enemy[] = [];
  const sections: number[] = [];
  const ground = (left: number, right: number) =>
    solids.push({ mesh: { left, right, bottom: -1, top: 0 } });
  const span = PATROL.to - PATROL.from;
  let x = 0;
  gaps.forEach((gap, index) => {
    if (index > 0) sections.push(x + 0.5);
    ground(x, x + SECTION_PLATFORM);
    const arrival = (x + 0.5 - start.x) / rules.run;
    const phase = (((span - speed * arrival) % (2 * span)) + 2 * span) % (2 * span);
    enemies.push({ left: x + PATROL.from, right: x + PATROL.to, y: 0, phase: phase / span });
    x += SECTION_PLATFORM + gap;
    ground(x, x + SECTION_STEP);
    x += SECTION_STEP + gap;
  });
  ground(x, x + 4);

  return {
    width: x + 4,
    height: 10,
    solids,
    start,
    goal: { solid: solids.length - 1, left: x + 0.5, right: x + 4, rest: false },
    enemies,
    sections,
  };
}

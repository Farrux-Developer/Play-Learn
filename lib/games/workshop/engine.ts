// The engine of World Workshop (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// section 4): the hero, the lantern robot, on a level of solids, seen from the side, stepped at a
// fixed rate. It grew out of Physics Lab's physics (the game before this one, copied, not
// moved), whose courses it plays the same, number for number. Plain arithmetic without imports but
// the level format, so a worker runs it with the learner's code and Node runs it in the tests; the
// same level, rules and input give the same run everywhere.
// Units are metres and seconds; y points up, and the hero's position is the middle of its feet.

import {
  type Box,
  type InputScript,
  type Keys,
  type Piece,
  type Pilot,
  type Rules,
  type Solid,
  TICK_RATE,
  type WorkshopLevel,
} from "@/content/workshop-schema";

export type Body = { x: number; y: number; vx: number; vy: number; onGround: boolean };

// What a step's rules see of the keys. `jump` is a press: on the tick it is made, and on the ticks
// after it while the jump buffer keeps it and it has not met the ground. With no buffer it is
// Physics Lab's press, so a learner's `update` must check the ground itself.
export type Input = { left: boolean; right: boolean; jump: boolean };

// What a step does to the hero, apart from bumping into things: the rules, or the learner's code.
// It changes `body` in place. The body's `onGround` is true during coyote time too: the hero still
// counts as standing for a jump just after it ran off an edge.
export type Move = (body: Body, input: Input, dt: number) => void;

// What a driver sees at the start of a tick.
type View = Readonly<Body> & { tick: number; t: number; deaths: number };

// Who holds the keys: a recorded run, Physics Lab's ghost, a bot. `idle` says, after a tick,
// whether the driver will press nothing more, so the run may end at rest; without it, a tick
// without keys is idle.
type Driver = { keys: (view: View) => Keys; idle?: (tick: number) => boolean };

// Makes a fresh driver for each run, at the run's steps a second, so one `Drive` plays any number
// of runs.
export type Drive = (rate: number) => Driver;

// The hero's size.
export const HALF_WIDTH = 0.3;
export const HEIGHT = 0.8;
// A jump that peaks with the feet within this of the top of a solid the hero presses against climbs
// onto it (the mantle).
const LEDGE_GRAB = 0.1;
// An enemy's size, round the middle of its feet.
export const ENEMY_HALF_WIDTH = 0.3;
export const ENEMY_HEIGHT = 0.6;
// Half the side of a coin's square, round its middle.
const COIN_HALF = 0.25;
// How much the deck grips a crate: it slows by this × gravity every second.
export const CRATE_GRIP = 0.3;
// How close the hero must stand to a crate's side to push it.
const CONTACT = 1e-3;
// Below this the hero has fallen; this far outside the level it has flown off.
const FLOOR = -1;
const AWAY = 30;
// How long a run lasts at most unless the caller says otherwise.
const MAX_SECONDS = 10;
// How long the hero, and every crate, must stand still to count as stopped.
const REST_SECONDS = 0.25;
// A little slack for numbers that should be equal.
const EPSILON = 1e-6;

const NO_KEYS: Keys = { left: false, right: false, jump: false };

// A crate as it moves: its left side, its bottom and its speeds.
type CrateState = { x: number; y: number; vx: number; vy: number; onGround: boolean };

// One moment of a run, for drawing it and judging it. `crates` only on a level that has them.
export type Frame = {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  onGround: boolean;
  crates?: readonly { x: number; y: number }[];
};

type Ending =
  // It came to rest standing on a solid.
  | "stopped"
  // It stood on the goal's stretch, on a level whose goal does not ask for rest.
  | "reached"
  // It went out through the level's hidden exit.
  | "exited"
  // It fell below the level, with no life left.
  | "fell"
  // It touched a spike or an enemy, with no life left.
  | "died"
  // It left the level upwards or sideways and never came back.
  | "flew"
  // It was still going when the run ran out of time.
  | "timeout"
  // The code made a number that is not a number.
  | "broken";

export type Death = { t: number; x: number; cause: "fall" | "spike" | "enemy"; section: number };

export type Run = {
  frames: Frame[];
  ending: Ending;
  // Where it ended: its last position.
  x: number;
  y: number;
  // The solid it stands on at the end, if it stopped (its index).
  solid: number | null;
  // Whether it bumped its head on the bottom of a solid or a crate.
  bonked: boolean;
  // Whether it climbed onto a ledge by the mantle rule.
  mantled: boolean;
  // The highest its feet got.
  peak: number;
  // Where and when a press met the ground, or coyote time: each jump, by the rules.
  jumps: { x: number; t: number }[];
  // When it first stood on the goal's solid, and on the goal's stretch of it, in seconds.
  landedAt: number | null;
  reachedAt: number | null;
  // When it went out through the exit.
  exitedAt: number | null;
  // The coins it took, in the order it took them.
  coins: { index: number; t: number }[];
  deaths: Death[];
  // Every crate at the end.
  crates: CrateState[];
  // The keys it held, tick by tick, in ticks of this run's rate: replayed at the same rate, it
  // gives the same run.
  script: InputScript;
  // The steps a second it ran at, and how many it ran.
  rate: number;
  ticks: number;
};

export type Options = {
  // Steps a second; TICK_RATE unless a mission compares rates.
  rate?: number;
  // The rules of a step, in place of `movement(rules)`: the learner's code. The engine still reads
  // `rules` for coyote time, the buffer, and the crates (their friction and top speed).
  move?: Move;
  maxSeconds?: number;
  // How many deaths end the run: 1, the first. A death with lives left starts the hero again at the
  // last checkpoint it passed, or at the start.
  lives?: number;
  // How many of the level's section starts, from the first on, are checkpoints.
  checkpoints?: number;
  // The enemies' walking speed, in m/s.
  enemySpeed?: number;
  // The crates' mass, in kg, and the hero's push, in newtons.
  push?: { mass: number; force: number };
  // Whether to keep every frame; a sweep of many runs keeps none.
  frames?: boolean;
};

// A run as it stands between two ticks, for a page that plays it live: the engine's own objects,
// the same ones every time, to be read and never changed.
export type Live = {
  readonly body: Readonly<Body>;
  readonly crates: readonly Readonly<CrateState>[];
  // The coins taken, by their index in the level.
  readonly taken: ReadonlySet<number>;
  readonly deaths: readonly Death[];
};

export const colliderOf = (solid: Solid): Box => solid.collider ?? solid.mesh;

const overlaps = (x: number, left: number, right: number) =>
  x + HALF_WIDTH > left + EPSILON && x - HALF_WIDTH < right - EPSILON;

// Whether the hero's box overlaps `box`, touching edges aside.
const touches = (body: Body, box: Box) =>
  overlaps(body.x, box.left, box.right) &&
  body.y < box.top - EPSILON &&
  body.y + HEIGHT > box.bottom + EPSILON;

const crateBox = (crate: CrateState, size: number): Box => ({
  left: crate.x,
  right: crate.x + size,
  bottom: crate.y,
  top: crate.y + size,
});

// Where an enemy is at `t`: the middle of its feet walks to and fro between `left` and `right`.
export function enemyAt(
  enemy: NonNullable<WorkshopLevel["enemies"]>[number],
  speed: number,
  t: number,
): number {
  const span = enemy.right - enemy.left;
  if (span <= 0) return enemy.left;
  const along = (enemy.phase * span + speed * t) % (2 * span);

  return enemy.left + (along <= span ? along : 2 * span - along);
}

type Contact = { standing: boolean; bonked: boolean; mantled: boolean };

// What standing, landing, climbing and bumping do to the hero against one box, after the move: the
// engine's own rules, never the learner's. A box is landed on from above, bumped from below, and
// stops the hero at its sides, unless the hero's feet rise to within LEDGE_GRAB of its top.
function collideBox(body: Body, before: Body, box: Box): Contact {
  const contact: Contact = { standing: false, bonked: false, mantled: false };
  if (!overlaps(body.x, box.left, box.right)) return contact;
  if (body.y >= box.top - EPSILON) {
    contact.standing = Math.abs(body.y - box.top) < EPSILON && body.vy <= 0;

    return contact;
  }
  if (body.y + HEIGHT <= box.bottom) return contact;
  if (before.y >= box.top - EPSILON) {
    // It came down onto the box from above.
    body.y = box.top;
    body.vy = 0;
    contact.standing = true;
  } else if (before.y + HEIGHT <= box.bottom + EPSILON) {
    // It rose into the box from below.
    body.y = box.bottom - HEIGHT;
    body.vy = Math.min(0, body.vy);
    contact.bonked = true;
  } else if (!overlaps(before.x, box.left, box.right)) {
    // It ran into a side: it climbs on if its jump peaks with its feet nearly at the top, and
    // stops at the side otherwise. Only at the peak: a jump fast enough to clear the top rises
    // past it instead.
    if (before.vy > 0 && body.vy <= 0 && box.top - body.y <= LEDGE_GRAB + EPSILON) {
      body.y = box.top;
      body.vy = 0;
      contact.standing = true;
      contact.mantled = true;
    } else {
      body.x = body.x > before.x ? box.left - HALF_WIDTH : box.right + HALF_WIDTH;
      body.vx = 0;
    }
  }

  return contact;
}

// A crate against the solids: it lands on tops and stops at sides.
function settleCrate(crate: CrateState, before: CrateState, size: number, boxes: readonly Box[]) {
  crate.onGround = false;
  for (const box of boxes) {
    const inside = crate.x + size > box.left + EPSILON && crate.x < box.right - EPSILON;
    if (!inside) continue;
    if (crate.y >= box.top - EPSILON) {
      if (Math.abs(crate.y - box.top) < EPSILON && crate.vy <= 0) crate.onGround = true;
      continue;
    }
    if (crate.y + size <= box.bottom) continue;
    if (before.y >= box.top - EPSILON) {
      crate.y = box.top;
      crate.vy = 0;
      crate.onGround = true;
    } else if (!(before.x + size > box.left + EPSILON && before.x < box.right - EPSILON)) {
      crate.x = crate.x > before.x ? box.left - size : box.right;
      crate.vx = 0;
    }
  }
}

// Where the hero starts again after a death: the last checkpoint it passed, standing on the
// highest solid there, or the level's start.
function respawnOf(level: WorkshopLevel, checkpoint: number | null): { x: number; y: number } {
  const x = checkpoint === null ? undefined : level.sections?.[checkpoint];
  if (x === undefined) return level.start;
  const tops = level.solids
    .map(colliderOf)
    .filter((box) => x >= box.left && x <= box.right && box.top <= level.height)
    .map((box) => box.top);

  return tops.length === 0 ? level.start : { x, y: Math.max(...tops) };
}

const sameKeys = (a: Keys, b: Keys) =>
  a.left === b.left && a.right === b.right && a.jump === b.jump;

// Plays `level` at `options.rate` steps a second, to its end: see `play`.
export function simulate(
  level: WorkshopLevel,
  rules: Rules,
  drive: Drive,
  options: Options = {},
): Run {
  const run = play(level, rules, drive, options);
  for (;;) {
    const step = run.next();
    if (step.done) return step.value;
  }
}

// Plays `level` one tick at a time: `drive` holds the keys, `rules` (or the learner's
// `options.move`) moves the hero, and the engine collides it with the solids and the crates, takes
// coins, kills on spikes, enemies and falls, and ends the run. It stops before each tick and goes on
// when it is asked for the next, so a person can hold the keys too. A move that throws stops the run
// with its error, which the caller reports.
export function* play(
  level: WorkshopLevel,
  rules: Rules,
  drive: Drive,
  options: Options = {},
): Generator<Live, Run, undefined> {
  const rate = options.rate ?? TICK_RATE;
  const dt = 1 / rate;
  const move = options.move ?? movement(rules);
  const lives = options.lives ?? 1;
  const checkpoints = options.checkpoints ?? 0;
  const enemySpeed = options.enemySpeed ?? 1;
  const push = options.push ?? { mass: 1, force: 0 };
  const keepFrames = options.frames ?? true;
  const driver = drive(rate);
  const boxes = level.solids.map(colliderOf);
  const crateSizes = (level.crates ?? []).map((crate) => crate.size);
  const crates: CrateState[] = (level.crates ?? []).map((crate) => ({
    x: crate.x,
    y: crate.y ?? level.start.y,
    vx: 0,
    vy: 0,
    onGround: true,
  }));
  const body: Body = { x: level.start.x, y: level.start.y, vx: 0, vy: 0, onGround: true };
  const frameOf = (t: number): Frame =>
    crates.length === 0
      ? { t, ...body }
      : { t, ...body, crates: crates.map((crate) => ({ x: crate.x, y: crate.y })) };
  const frames: Frame[] = keepFrames ? [frameOf(0)] : [];
  const script: { tick: number; keys: Keys }[] = [];
  const jumps: Run["jumps"] = [];
  const coins: Run["coins"] = [];
  const taken = new Set<number>();
  const deaths: Death[] = [];
  let previous = NO_KEYS;
  // The tick of a jump press that has not fired yet.
  let pressedAt: number | null = null;
  // Ticks since the hero last stood on something, and whether it has jumped since.
  let airTicks = 0;
  let jumpedInAir = false;
  let checkpoint: number | null = null;
  let bonked = false;
  let mantled = false;
  let peak = body.y;
  let still = 0;
  let solid: number | null = null;
  let landedAt: number | null = null;
  let reachedAt: number | null = null;
  let exitedAt: number | null = null;
  let ending: Ending = "timeout";
  const steps = Math.round((options.maxSeconds ?? MAX_SECONDS) * rate);
  let ticks = 0;
  const live: Live = { body, crates, taken, deaths };
  for (let tick = 0; tick < steps; tick++) {
    yield live;
    ticks = tick + 1;
    const t = ticks * dt;
    const keys = driver.keys({ ...body, tick, t: tick * dt, deaths: deaths.length });
    if (!sameKeys(keys, script.at(-1)?.keys ?? NO_KEYS) || script.length === 0) {
      script.push({ tick, keys: { ...keys } });
    }
    if (keys.jump && !previous.jump) pressedAt = tick;
    previous = keys;
    // A press counts while the buffer keeps it; the ground counts while coyote time lasts.
    const jump = pressedAt !== null && (tick - pressedAt) * dt <= rules.buffer + EPSILON;
    const coyote = !jumpedInAir && airTicks > 0 && airTicks * dt <= rules.coyote + EPSILON;
    const grounded = body.onGround || coyote;
    if (jump && grounded) {
      pressedAt = null;
      jumpedInAir = true;
      jumps.push({ x: body.x, t: tick * dt });
    }
    const input: Input = { left: keys.left, right: keys.right, jump };

    // A crate is pushed by a hero that stands against its side and runs into it.
    const pushed = crates.map((crate, index) => {
      const size = crateSizes[index] ?? 1;
      const beside =
        body.y < crate.y + size - EPSILON && body.y + HEIGHT > crate.y + EPSILON && crate.onGround;
      const fromLeft = input.right && body.x < crate.x && body.x + HALF_WIDTH >= crate.x - CONTACT;
      const fromRight =
        input.left && body.x > crate.x + size && body.x - HALF_WIDTH <= crate.x + size + CONTACT;

      return beside ? (fromLeft ? 1 : fromRight ? -1 : 0) : 0;
    });

    const before = { ...body };
    // The move sees a copy: whatever else it puts on the object, only these four numbers count.
    const moved = { ...body, onGround: grounded };
    move(moved, { ...input }, dt);
    body.x = moved.x;
    body.y = moved.y;
    body.vx = moved.vx;
    body.vy = moved.vy;
    if (![body.x, body.y, body.vx, body.vy].every(Number.isFinite)) {
      ending = "broken";
      break;
    }

    // The crates: pushed, they speed up by force ÷ mass less the deck's grip, up to the run's
    // speed; left alone on the ground, the grip slows them; in the air, they fall.
    const grip = CRATE_GRIP * rules.gravity;
    crates.forEach((crate, index) => {
      // A crate that fell off the level stays where it fell.
      if (crate.y < FLOOR) return;
      const size = crateSizes[index] ?? 1;
      const was = { ...crate };
      const direction = pushed[index] ?? 0;
      if (direction !== 0) {
        const speed = Math.abs(crate.vx) + (push.force / push.mass - grip) * dt;
        crate.vx = direction * Math.min(rules.run, Math.max(0, speed));
      } else if (crate.onGround) {
        crate.vx = Math.sign(crate.vx) * Math.max(0, Math.abs(crate.vx) - grip * dt);
      }
      crate.vy -= rules.gravity * dt;
      crate.x += crate.vx * dt;
      crate.y += crate.vy * dt;
      settleCrate(crate, was, size, boxes);
    });

    solid = null;
    let onCrate = false;
    for (const [index, box] of boxes.entries()) {
      const contact = collideBox(body, before, box);
      if (contact.standing) solid = index;
      bonked ||= contact.bonked;
      mantled ||= contact.mantled;
    }
    for (const [index, crate] of crates.entries()) {
      const contact = collideBox(body, before, crateBox(crate, crateSizes[index] ?? 1));
      onCrate ||= contact.standing;
      bonked ||= contact.bonked;
      mantled ||= contact.mantled;
    }
    body.onGround = solid !== null || onCrate;
    if (body.onGround) {
      airTicks = 0;
      jumpedInAir = false;
    } else {
      airTicks += 1;
    }
    peak = Math.max(peak, body.y);

    const { goal } = level;
    if (solid === goal.solid) {
      landedAt ??= t;
      if (reachedAt === null && body.x >= goal.left - EPSILON && body.x <= goal.right + EPSILON) {
        reachedAt = t;
      }
    }
    level.coins?.forEach((coin, index) => {
      if (taken.has(index)) return;
      const square = {
        left: coin.x - COIN_HALF,
        right: coin.x + COIN_HALF,
        bottom: coin.y - COIN_HALF,
        top: coin.y + COIN_HALF,
      };
      if (touches(body, square)) {
        taken.add(index);
        coins.push({ index, t });
      }
    });
    const sections = level.sections ?? [];
    sections.slice(0, checkpoints).forEach((start, index) => {
      if (body.x >= start && (checkpoint === null || index > checkpoint)) checkpoint = index;
    });

    const cause: Death["cause"] | null =
      body.y < FLOOR
        ? "fall"
        : level.spikes?.some((spike) => touches(body, spike))
          ? "spike"
          : level.enemies?.some((enemy) => {
                const x = enemyAt(enemy, enemySpeed, t);
                return touches(body, {
                  left: x - ENEMY_HALF_WIDTH,
                  right: x + ENEMY_HALF_WIDTH,
                  bottom: enemy.y,
                  top: enemy.y + ENEMY_HEIGHT,
                });
              })
            ? "enemy"
            : null;
    if (cause !== null) {
      deaths.push({
        t,
        x: body.x,
        cause,
        section: sections.filter((start) => body.x >= start).length,
      });
      if (deaths.length >= lives) {
        if (keepFrames) frames.push(frameOf(t));
        ending = cause === "fall" ? "fell" : "died";
        break;
      }
      const again = respawnOf(level, checkpoint);
      Object.assign(body, { x: again.x, y: again.y, vx: 0, vy: 0, onGround: true });
      solid = null;
      pressedAt = null;
      airTicks = 0;
      jumpedInAir = false;
      still = 0;
    }
    if (keepFrames) frames.push(frameOf(t));
    if (cause !== null) continue;

    if (level.exit && touches(body, level.exit)) {
      exitedAt = t;
      ending = "exited";
      break;
    }
    if (!goal.rest && reachedAt !== null) {
      ending = "reached";
      break;
    }
    if (body.y > level.height + AWAY || body.x < -AWAY || body.x > level.width + AWAY) {
      ending = "flew";
      break;
    }
    const idle = driver.idle?.(tick) ?? (!keys.left && !keys.right && !keys.jump);
    const cratesStill = crates.every(
      (crate) => crate.y < FLOOR || (crate.onGround && Math.abs(crate.vx) < EPSILON),
    );
    still = idle && body.onGround && Math.abs(body.vx) < EPSILON && cratesStill ? still + dt : 0;
    if (still >= REST_SECONDS - EPSILON) {
      ending = "stopped";
      break;
    }
  }

  return {
    frames,
    ending,
    x: body.x,
    y: body.y,
    solid: ending === "stopped" ? solid : null,
    bonked,
    mantled,
    peak,
    jumps,
    landedAt,
    reachedAt,
    exitedAt,
    coins,
    deaths,
    crates,
    script,
    rate,
    ticks,
  };
}

// Whether a run got to the level's goal: at rest on its stretch, for a goal that asks for rest
// (Physics Lab's); on its stretch at any moment, otherwise. A bump on the way is a goal of its own
// (`noBump`), not part of this one.
export function reachedGoal(level: WorkshopLevel, run: Run): boolean {
  const { goal } = level;
  if (!goal.rest) return run.reachedAt !== null;

  return (
    run.ending === "stopped" &&
    run.solid === goal.solid &&
    run.x >= goal.left - EPSILON &&
    run.x <= goal.right + EPSILON
  );
}

// How far from the goal a run ended, in metres along the level: 0 when it got there.
export function missOf(level: WorkshopLevel, run: Run): number {
  if (reachedGoal(level, run)) return 0;
  if (run.ending === "flew" || run.ending === "timeout" || run.ending === "broken") return Infinity;
  const { goal } = level;
  if (run.x < goal.left) return goal.left - run.x;
  if (run.x > goal.right) return run.x - goal.right;

  // Inside the goal's stretch, but not at rest on its solid: it fell past it.
  return 1;
}

// The rules a slider mission gives the hero: it runs at `run` while a key is held, brakes with
// `friction` on the ground, jumps at `jump` when a jump fires, and falls with `gravity`. Physics
// Lab's, with a run to the left as well.
export function movement(rules: Rules): Move {
  return controls(rules, (body, dt) => {
    body.vy -= rules.gravity * dt;
    body.x += body.vx * dt;
    body.y += body.vy * dt;
  });
}

// The part of the rules that stays with the engine on a mission where the learner writes the rest:
// running, braking and jumping set the speeds; `step` moves the hero by them.
export function controls(rules: Rules, step: (body: Body, dt: number) => void): Move {
  return (body, input, dt) => {
    if (input.right) {
      body.vx = rules.run;
    } else if (input.left) {
      body.vx = -rules.run;
    } else if (body.onGround) {
      body.vx = Math.sign(body.vx) * Math.max(0, Math.abs(body.vx) - rules.friction * dt);
    }
    if (input.jump && body.onGround) body.vy = rules.jump;
    step(body, dt);
  };
}

// Physics Lab's ghost as a driver: it runs right, presses jump once on reaching each x of `jumps`
// in order, and lets go once it stands on the ground at or past `brakeAt` after its last press.
export function pilot(plan: Pilot): Drive {
  return () => {
    let next = 0;
    let braked = false;

    return {
      keys: (view) => {
        const press = next < plan.jumps.length && view.x >= (plan.jumps[next] ?? Infinity);
        if (press) next += 1;
        if (
          !braked &&
          next === plan.jumps.length &&
          view.onGround &&
          view.x >= plan.brakeAt &&
          !press
        ) {
          braked = true;
        }

        return { left: false, right: !braked, jump: press };
      },
      idle: () => braked,
    };
  };
}

// A recorded run as a driver: the keys of `script`, recorded at `scriptRate` steps a second, at
// whatever rate the run plays. Played at the rate it was recorded at, it repeats the run exactly.
export function replay(script: InputScript, scriptRate = TICK_RATE): Drive {
  return (rate) => {
    let index = 0;
    const last = script.at(-1);
    // The tick of the script that a tick of the run falls in.
    const atOf = (tick: number) => Math.floor((tick * scriptRate) / rate + EPSILON);

    return {
      keys: (view) => {
        const at = atOf(view.tick);
        while ((script.at(index + 1)?.tick ?? Infinity) <= at) index += 1;
        const entry = script.at(index);

        return entry === undefined || entry.tick > at ? NO_KEYS : entry.keys;
      },
      idle: (tick) =>
        last === undefined ||
        (atOf(tick) >= last.tick && !last.keys.left && !last.keys.right && !last.keys.jump),
    };
  };
}

// The placement grid: cells of 1 m, a column from the left and a row from the bottom. A platform
// is 2 by 0.5 m in the top half of its cell, so its top is a whole number and the hero stands in
// the cell above; on an odd turn it stands upright, 0.5 by 2 m from the bottom of its cell. A crate
// fills its cell; a coin sits in its middle; a spike is its bottom half, so it stands on a
// platform's top. Lamps and cameras are scenery, with nothing to collide with.
export const PLATFORM_LENGTH = 2;
const PLATFORM_THICKNESS = 0.5;

export function boxOfPiece(piece: Piece): Box | null {
  const { column: left, row: bottom } = piece;
  switch (piece.kind) {
    case "platform": {
      if (piece.turn % 2 === 1) {
        return { left, right: left + PLATFORM_THICKNESS, bottom, top: bottom + PLATFORM_LENGTH };
      }

      return {
        left,
        right: left + PLATFORM_LENGTH,
        bottom: bottom + 1 - PLATFORM_THICKNESS,
        top: bottom + 1,
      };
    }
    case "crate":
      return { left, right: left + 1, bottom, top: bottom + 1 };
    case "coin":
      return { left, right: left + 1, bottom, top: bottom + 1 };
    case "spike":
      return { left, right: left + 1, bottom, top: bottom + PLATFORM_THICKNESS };
    case "lamp":
    case "camera":
      return null;
  }
}

// The level with the placed pieces in it. The pieces' solids come after the level's own, so the
// goal's index still names the same solid.
export function withPieces(level: WorkshopLevel, pieces: readonly Piece[]): WorkshopLevel {
  const solids: Solid[] = [...level.solids];
  const crates = [...(level.crates ?? [])];
  const coins = [...(level.coins ?? [])];
  const spikes = [...(level.spikes ?? [])];
  for (const piece of pieces) {
    const box = boxOfPiece(piece);
    if (box === null) continue;
    switch (piece.kind) {
      case "platform":
        solids.push({ mesh: box });
        break;
      case "crate":
        crates.push({ x: box.left, y: box.bottom, size: 1 });
        break;
      case "coin":
        coins.push({ x: box.left + 0.5, y: box.bottom + 0.5 });
        break;
      case "spike":
        spikes.push(box);
        break;
      default:
        break;
    }
  }

  return { ...level, solids, crates, coins, spikes };
}

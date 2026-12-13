// World Workshop's engine: Physics Lab's three courses played as levels give Physics Lab's measured
// numbers (the windows of the sliders, the landing times at three rates, the broken engine's
// bugs); solids land, stop, bump and let a jump that peaks at a ledge climb on; coyote time and the
// jump buffer; crates with mass; coins, spikes, enemies, checkpoints and the exit; a recorded run
// replays exactly; the placement grid turns pieces into the level.

import { describe, expect, it } from "vitest";
import { KNOB_VALUES, type Pilot, type Rules, type WorkshopLevel } from "@/content/workshop-schema";
import {
  type Body,
  type Drive,
  type Input,
  type Run,
  boxOfPiece,
  controls,
  enemyAt,
  missOf,
  movement,
  pilot,
  reachedGoal,
  replay,
  simulate,
  withPieces,
} from "@/lib/games/workshop/engine";

const EARTH = 9.8;
const earth: Rules = { gravity: EARTH, jump: 7, run: 4, friction: 20, coyote: 0, buffer: 0 };

// Physics Lab's courses as levels: a platform is a solid from the fall line up to its top.
const ground = (left: number, right: number, top: number) => ({
  mesh: { left, right, bottom: -1, top },
});

// The first course: a ledge, a gap under a beam, a higher platform beyond.
const gap: WorkshopLevel = {
  width: 15,
  height: 10,
  solids: [
    ground(0, 5, 2),
    ground(9, 12, 3),
    { mesh: { left: 5.5, right: 8.5, bottom: 5.8, top: 6.3 } },
  ],
  start: { x: 1.5, y: 2 },
  goal: { solid: 1, left: 9, right: 12, rest: true },
};
const gapPilot: Pilot = { jumps: [4.6], brakeAt: 0 };

// The second: one long platform with a flag near its end.
const slide: WorkshopLevel = {
  width: 15,
  height: 10,
  solids: [ground(0, 13, 2)],
  start: { x: 1, y: 2 },
  goal: { solid: 0, left: 9.5, right: 11.5, rest: true },
};
const slidePilot: Pilot = { jumps: [], brakeAt: 4 };

// The broken engine's: the gap, a long platform with a flag, the brake line after the landing.
const course: WorkshopLevel = {
  width: 15,
  height: 10,
  solids: [ground(0, 5, 2), ground(9, 15, 3)],
  start: { x: 1.5, y: 2 },
  goal: { solid: 1, left: 12.5, right: 13.5, rest: true },
};
const coursePilot: Pilot = { jumps: [4.6], brakeAt: 10 };

// A flat floor from 0 to `right`, its top at 0.
const flat = (right = 20, extra: Partial<WorkshopLevel> = {}): WorkshopLevel => ({
  width: right,
  height: 8,
  solids: [ground(0, right, 0)],
  start: { x: 1, y: 0 },
  goal: { solid: 0, left: right - 2, right, rest: false },
  ...extra,
});

// A driver from a function of the view, with nothing to say about idling.
const driving =
  (keys: (view: Body & { tick: number }) => Partial<Input>): Drive =>
  () => ({ keys: (view) => ({ left: false, right: false, jump: false, ...keys(view) }) });

const passes = (level: WorkshopLevel, run: Run) => reachedGoal(level, run) && !run.bonked;

describe("Physics Lab's courses, played the same", () => {
  it("keeps the gravity window: the Earth with 6.5 to 7.5 m/s, Mars with 3 and 3.5", () => {
    const solved = KNOB_VALUES.gravity.flatMap((gravity) =>
      KNOB_VALUES.jump
        .filter((jump) => passes(gap, simulate(gap, { ...earth, gravity, jump }, pilot(gapPilot))))
        .map((jump) => `${String(gravity)}/${String(jump)}`),
    );
    expect(solved).toEqual(["3.7/3", "3.7/3.5", "9.8/6.5", "9.8/7", "9.8/7.5"]);
  });

  it("bumps the beam on the Moon with the starter's 6 m/s", () => {
    const run = simulate(gap, { ...earth, gravity: 1.6, jump: 6 }, pilot(gapPilot));
    expect(run.bonked).toBe(true);
    expect(passes(gap, run)).toBe(false);
  });

  it("keeps the friction window: grip 0.25 to 0.3 at 6 m/s, 0.45 to 0.55 at 8, none at 4", () => {
    const window = (speed: number) =>
      KNOB_VALUES.grip.filter((grip) =>
        reachedGoal(
          slide,
          simulate(
            slide,
            { ...earth, jump: 0, run: speed, friction: grip * EARTH },
            pilot(slidePilot),
          ),
        ),
      );
    expect(window(6)).toEqual([0.25, 0.3]);
    expect(window(8)).toEqual([0.45, 0.5, 0.55]);
    expect(window(4)).toEqual([]);
    const ice = simulate(
      slide,
      { ...earth, jump: 0, run: 6, friction: 0.05 * EARTH },
      pilot(slidePilot),
    );
    expect(ice.ending).toBe("fell");
    expect(ice.x).toBeGreaterThan(13);
  });

  it("lands steps of dt at the same moment at 30, 60 and 144 Hz, and steps of 1/60 apart", () => {
    const landings = (step: (body: Body, dt: number) => void) =>
      [30, 60, 144].map((rate) => {
        const run = simulate(gap, earth, pilot(gapPilot), { rate, move: controls(earth, step) });
        expect(reachedGoal(gap, run)).toBe(true);

        return run.landedAt;
      });
    const byDt = landings((body, dt) => {
      body.vy -= EARTH * dt;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
    });
    expect(byDt[0]).toBeCloseTo(2.033, 3);
    expect(byDt[1]).toBeCloseTo(2.033, 3);
    expect(byDt[2]).toBeCloseTo(2.042, 3);
    const positionFirst = landings((body, dt) => {
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.vy -= EARTH * dt;
    });
    expect(positionFirst[0]).toBeCloseTo(2.133, 3);
    expect(positionFirst[1]).toBeCloseTo(2.083, 3);
    expect(positionFirst[2]).toBeCloseTo(2.056, 3);
    const bySixtieth = landings((body) => {
      body.vy -= EARTH / 60;
      body.x += body.vx / 60;
      body.y += body.vy / 60;
    });
    expect(bySixtieth[0]).toBeCloseTo(4.067, 3);
    expect(bySixtieth[1]).toBeCloseTo(2.033, 3);
    expect(bySixtieth[2]).toBeCloseTo(0.847, 3);
  });

  it("stops the fixed engine at 13.2 m, and each of its three bugs keeps it from the flag", () => {
    const update =
      (bug: "none" | "gravity" | "friction" | "jump") => (body: Body, input: Input, dt: number) => {
        if (input.right) {
          body.vx = 4;
        } else if (body.onGround) {
          body.vx = Math.max(0, body.vx - (bug === "friction" ? 2.5 : 2.5 * dt));
        }
        if (bug === "jump" ? input.jump || body.onGround : input.jump && body.onGround) {
          body.vy = 7;
        }
        body.vy += (bug === "gravity" ? 1 : -1) * EARTH * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
      };
    const play = (bug: Parameters<typeof update>[0]) =>
      simulate(course, { ...earth, friction: 2.5 }, pilot(coursePilot), { move: update(bug) });
    const fixed = play("none");
    expect(reachedGoal(course, fixed)).toBe(true);
    expect(fixed.x).toBeCloseTo(13.2, 3);
    expect(play("gravity").ending).toBe("flew");
    const sticky = play("friction");
    expect(sticky.ending).toBe("stopped");
    expect(missOf(course, sticky)).toBeCloseTo(2.44, 2);
    const hopping = play("jump");
    expect(hopping.ending).toBe("fell");
    expect(hopping.x).toBeGreaterThan(15);
  });
});

describe("simulate", () => {
  it("is deterministic: the same level, rules and driver give the same run", () => {
    expect(simulate(gap, earth, pilot(gapPilot))).toEqual(simulate(gap, earth, pilot(gapPilot)));
  });

  it("lands from above, stops at a side, and bumps a head on a bottom", () => {
    const step: WorkshopLevel = flat(12, {
      solids: [ground(0, 4, 0), ground(4, 12, 0.5)],
      goal: { solid: 1, left: 6, right: 12, rest: true },
    });
    const jumped = simulate(step, earth, pilot({ jumps: [3], brakeAt: 6 }));
    expect(jumped.jumps).toHaveLength(1);
    expect(jumped.ending).toBe("stopped");
    expect(jumped.solid).toBe(1);
    const walked = simulate(step, earth, pilot({ jumps: [], brakeAt: 6 }));
    expect(walked.x).toBeCloseTo(4 - 0.3);
    expect(walked.ending).toBe("timeout");

    const low = flat(20, {
      solids: [ground(0, 20, 0), { mesh: { left: 2, right: 4, bottom: 1.5, top: 2 } }],
    });
    const bumped = simulate(low, earth, pilot({ jumps: [2], brakeAt: 5 }));
    expect(bumped.bonked).toBe(true);
    expect(bumped.peak).toBeLessThanOrEqual(1.5 - 0.8 + 1e-9);
  });

  it("climbs a ledge when the jump peaks just under its top, and only then", () => {
    const ledge = (height: number): WorkshopLevel => ({
      width: 12,
      height: 8,
      solids: [ground(0, 5, 0), ground(5, 10, height)],
      start: { x: 4.7, y: 0 },
      goal: { solid: 1, left: 5, right: 10, rest: false },
    });
    for (const height of [1, 2, 3]) {
      const level = ledge(height);
      const jumpWith = (jump: number) =>
        simulate(level, { ...earth, jump }, pilot({ jumps: [0], brakeAt: 5 }));
      const right = jumpWith(Math.sqrt(2 * EARTH * height));
      expect(right.mantled).toBe(true);
      expect(right.ending).toBe("reached");
      const half = jumpWith(Math.sqrt(EARTH * height));
      expect(half.mantled).toBe(false);
      expect(half.reachedAt).toBeNull();
      expect(height - half.peak).toBeGreaterThan(0.4);
      // A jump far too fast rises past the top instead of climbing on.
      const wild = jumpWith(2 * EARTH * height);
      expect(wild.mantled).toBe(false);
      expect(wild.peak).toBeGreaterThan(height + 10);
    }
  });

  it("ends a run whose numbers stop being numbers, and one that flies off", () => {
    const broken = simulate(gap, earth, pilot(gapPilot), {
      move: (body) => {
        body.x = Number.NaN;
      },
    });
    expect(broken.ending).toBe("broken");
    expect(missOf(gap, broken)).toBe(Infinity);
    const flown = simulate(gap, earth, pilot(gapPilot), {
      move: (body, _input, dt) => {
        body.y += 50 * dt;
      },
    });
    expect(flown.ending).toBe("flew");
  });

  it("keeps only the position and the speeds of what the move does to the body", () => {
    const run = simulate(slide, { ...earth, friction: 5 }, pilot(slidePilot), {
      move: (body, input, dt) => {
        movement({ ...earth, friction: 5 })(body, input, dt);
        Object.assign(body, { onGround: false, extra: 1 });
      },
    });
    expect(run.ending).toBe("stopped");
  });

  it("runs left as well as right, and brakes either way", () => {
    const level = flat(20, {
      start: { x: 10, y: 0 },
      goal: { solid: 0, left: 0, right: 20, rest: true },
    });
    const run = simulate(
      level,
      { ...earth, friction: 5 },
      driving((view) => ({ left: view.tick < 30 })),
    );
    expect(run.ending).toBe("stopped");
    // 0.5 s at 4 m/s, then a slide of 4² / (2 × 5) = 1.6 m.
    expect(10 - run.x).toBeGreaterThan(2 + 1.5);
    expect(10 - run.x).toBeLessThan(2 + 1.7);
  });
});

describe("coyote time and the jump buffer", () => {
  // The hero runs off the end of a floor at x 5; `late` ticks after its first tick in the air, it
  // presses jump.
  const edge = flat(5, { goal: { solid: 0, left: 0, right: 5, rest: true } });
  const runOff = (coyote: number, late: number) => {
    let airborne: number | null = null;

    return simulate(
      edge,
      { ...earth, coyote },
      driving((view) => {
        if (!view.onGround && airborne === null) airborne = view.tick;
        return { right: true, jump: airborne !== null && view.tick === airborne + late - 1 };
      }),
    );
  };

  it("loses a press after the edge without coyote time", () => {
    expect(runOff(0, 1).jumps).toHaveLength(0);
  });

  it("keeps a press after the edge while coyote time lasts, and no longer", () => {
    expect(runOff(0.1, 3).jumps).toHaveLength(1);
    expect(runOff(0.1, 6).jumps).toHaveLength(1);
    expect(runOff(0.1, 7).jumps).toHaveLength(0);
  });

  it("gives no second jump in the air", () => {
    const run = simulate(
      flat(),
      { ...earth, coyote: 0.5 },
      driving((view) => ({ jump: view.tick === 0 || view.tick === 5 })),
    );
    expect(run.jumps).toHaveLength(1);
  });

  // The hero jumps in place at tick 0 and presses again `early` ticks before it lands.
  const landing = (() => {
    const run = simulate(
      flat(),
      earth,
      driving((view) => ({ jump: view.tick === 0 })),
    );
    return run.frames.findIndex((frame, index) => index > 1 && frame.onGround);
  })();
  const pressEarly = (buffer: number, early: number) =>
    simulate(
      flat(),
      { ...earth, buffer },
      driving((view) => ({ jump: view.tick === 0 || view.tick === landing - early })),
    );

  it("loses a press before the landing without a buffer", () => {
    expect(landing).toBeGreaterThan(80);
    expect(pressEarly(0, 3).jumps).toHaveLength(1);
  });

  it("keeps a press before the landing while the buffer lasts, and jumps on landing", () => {
    const run = pressEarly(0.08, 4);
    expect(run.jumps).toHaveLength(2);
    expect(run.jumps[1]?.t).toBeCloseTo(landing / 60, 6);
    expect(pressEarly(0.08, 6).jumps).toHaveLength(1);
  });
});

describe("crates", () => {
  // The hero stands against a crate; it pushes for 2 m, lets go, and the crate slides on.
  const yard: WorkshopLevel = {
    ...flat(16, { goal: { solid: 0, left: 0, right: 16, rest: true } }),
    start: { x: 1.7, y: 0 },
    crates: [{ x: 2, size: 1 }],
  };
  const push = (mass: number, force: number) => {
    const run = simulate(yard, earth, pilot({ jumps: [], brakeAt: 3.7 }), {
      push: { mass, force },
    });
    return { run, travel: (run.crates[0]?.x ?? 0) - 2 };
  };

  it("moves by force ÷ mass less the deck's grip, up to the run's speed", () => {
    // Capped: every push of 7 m/s² and more slides 4.72 m in all, by the formula.
    expect(push(2, 100).travel).toBeCloseTo(4.72, 1);
    expect(push(10, 50).travel).toBeCloseTo(3.43, 2);
    expect(push(20, 100).travel).toBeCloseTo(3.43, 2);
    expect(push(5, 20).travel).toBeCloseTo(2.74, 2);
    expect(push(2, 100).run.ending).toBe("stopped");
  });

  it("does not move when the push is weaker than the grip, and stops the hero at its side", () => {
    const { run, travel } = push(50, 100);
    expect(travel).toBe(0);
    expect(run.x).toBeCloseTo(2 - 0.3, 6);
    expect(run.ending).toBe("timeout");
  });

  it("can be stood on", () => {
    // A slow run and a short jump, so the hero comes down on the crate's top.
    const run = simulate(
      yard,
      { ...earth, run: 1, jump: 5 },
      pilot({ jumps: [1.7], brakeAt: 2.4 }),
      { push: { mass: 50, force: 20 } },
    );
    expect(run.ending).toBe("stopped");
    expect(run.y).toBeCloseTo(1, 6);
    expect(run.frames.at(-1)?.crates).toEqual([{ x: 2, y: 0 }]);
  });
});

describe("coins, spikes, enemies, checkpoints and the exit", () => {
  it("takes each coin once, in the order it reaches them", () => {
    const run = simulate(
      flat(20, {
        coins: [
          { x: 6, y: 0.5 },
          { x: 3, y: 0.5 },
          { x: 3, y: 4 },
        ],
      }),
      earth,
      driving(() => ({ right: true })),
    );
    expect(run.coins.map((coin) => coin.index)).toEqual([1, 0]);
    expect(run.ending).toBe("reached");
  });

  it("dies on a spike, and with lives left starts again at the last checkpoint", () => {
    const level = flat(20, {
      spikes: [{ left: 12, right: 13, bottom: 0, top: 0.5 }],
      sections: [5, 10, 15],
    });
    const once = simulate(
      level,
      earth,
      driving(() => ({ right: true })),
    );
    expect(once.ending).toBe("died");
    expect(once.deaths).toEqual([expect.objectContaining({ cause: "spike", section: 2 })]);
    const again = simulate(
      level,
      earth,
      driving(() => ({ right: true })),
      {
        lives: 3,
        checkpoints: 2,
      },
    );
    expect(again.deaths).toHaveLength(3);
    // Every life after the first starts at the second checkpoint, at x 10.
    const respawns = again.frames.filter((frame, index) => frame.x === 10 && index > 0);
    expect(respawns.length).toBeGreaterThanOrEqual(2);
    const noCheckpoint = simulate(
      level,
      earth,
      driving(() => ({ right: true })),
      { lives: 2 },
    );
    expect(noCheckpoint.frames.some((frame, index) => index > 0 && frame.x === 1)).toBe(true);
  });

  it("counts a fall as a death of the section it fell in", () => {
    const level = flat(20, { solids: [ground(0, 6, 0), ground(8, 20, 0)], sections: [9] });
    const run = simulate(
      level,
      earth,
      driving(() => ({ right: true })),
    );
    expect(run.ending).toBe("fell");
    expect(run.deaths).toEqual([expect.objectContaining({ cause: "fall", section: 0 })]);
  });

  it("walks an enemy to and fro, and dies on touching it", () => {
    const enemy = { left: 8, right: 12, y: 0, phase: 0.5 };
    expect(enemyAt(enemy, 1, 0)).toBe(10);
    expect(enemyAt(enemy, 1, 2)).toBe(12);
    expect(enemyAt(enemy, 1, 4)).toBe(10);
    expect(enemyAt(enemy, 1, 7)).toBe(9);
    expect(enemyAt({ ...enemy, right: 8 }, 1, 3)).toBe(8);
    const run = simulate(
      flat(20, { enemies: [enemy] }),
      earth,
      driving(() => ({ right: true })),
      {
        enemySpeed: 2,
      },
    );
    expect(run.ending).toBe("died");
    expect(run.deaths[0]?.cause).toBe("enemy");
  });

  it("ends a run that finds the exit", () => {
    const run = simulate(
      flat(20, { exit: { left: 4, right: 5, bottom: 0, top: 2 } }),
      earth,
      driving(() => ({ right: true })),
    );
    expect(run.ending).toBe("exited");
    expect(run.exitedAt).not.toBeNull();
  });

  it("ends a run on a goal without rest as soon as the hero stands on its stretch", () => {
    const level = flat(20);
    const run = simulate(
      level,
      earth,
      driving(() => ({ right: true })),
    );
    expect(run.ending).toBe("reached");
    expect(run.x).toBeGreaterThan(18 - 1e-6);
    expect(reachedGoal(level, run)).toBe(true);
    expect(missOf(level, run)).toBe(0);
  });
});

describe("replay", () => {
  it("repeats a recorded run tick for tick", () => {
    const recorded = simulate(gap, earth, pilot(gapPilot));
    const replayed = simulate(gap, earth, replay(recorded.script));
    expect(replayed.frames).toEqual(recorded.frames);
    expect(replayed.ending).toBe(recorded.ending);
    expect(recorded.script.length).toBeLessThan(5);
  });

  it("repeats a human's play, keys changing tick by tick", () => {
    const level: WorkshopLevel = {
      ...gap,
      coins: [{ x: 6, y: 4 }],
      goal: { ...gap.goal, rest: true },
    };
    const human = replay([
      { tick: 0, keys: { left: false, right: true, jump: false } },
      { tick: 40, keys: { left: false, right: true, jump: true } },
      { tick: 42, keys: { left: false, right: true, jump: false } },
      { tick: 60, keys: { left: true, right: false, jump: false } },
      { tick: 63, keys: { left: false, right: true, jump: false } },
      { tick: 140, keys: { left: false, right: false, jump: false } },
    ]);
    const first = simulate(level, earth, human);
    expect(first.jumps).toHaveLength(1);
    const again = simulate(level, earth, replay(first.script));
    expect(again).toEqual(first);
  });

  it("plays a script recorded at one rate at another by its time", () => {
    const at30 = simulate(gap, earth, pilot(gapPilot), { rate: 30 });
    const replayed = simulate(gap, earth, replay(at30.script, 30), { rate: 30 });
    expect(replayed.frames).toEqual(at30.frames);
    const at60 = simulate(gap, earth, replay(at30.script, 30), { rate: 60 });
    expect(at60.jumps).toHaveLength(1);
  });

  it("keeps no frames when asked, for a sweep of many runs", () => {
    const run = simulate(gap, earth, pilot(gapPilot), { frames: false });
    expect(run.frames).toEqual([]);
    expect(run.ending).toBe("stopped");
  });
});

describe("the placement grid", () => {
  it("turns pieces into boxes of 1 m cells", () => {
    expect(boxOfPiece({ kind: "platform", column: 3, row: 2, turn: 0 })).toEqual({
      left: 3,
      right: 5,
      bottom: 2.5,
      top: 3,
    });
    expect(boxOfPiece({ kind: "platform", column: 3, row: 2, turn: 3 })).toEqual({
      left: 3,
      right: 3.5,
      bottom: 2,
      top: 4,
    });
    expect(boxOfPiece({ kind: "lamp", column: 0, row: 0, turn: 0 })).toBeNull();
  });

  it("adds the pieces after the level's own solids, so the goal keeps its solid", () => {
    const base = flat(20, { solids: [ground(0, 6, 0), ground(9, 20, 0)] });
    const built = withPieces(base, [
      { kind: "platform", column: 6, row: -1, turn: 0 },
      { kind: "platform", column: 8, row: -1, turn: 0 },
      { kind: "coin", column: 10, row: 0, turn: 0 },
      { kind: "crate", column: 15, row: 0, turn: 0 },
      { kind: "spike", column: 12, row: 0, turn: 0 },
      { kind: "camera", column: 1, row: 4, turn: 0 },
    ]);
    expect(built.solids).toHaveLength(4);
    expect(built.goal.solid).toBe(0);
    expect(built.coins).toEqual([{ x: 10.5, y: 0.5 }]);
    expect(built.crates).toEqual([{ x: 15, y: 0, size: 1 }]);
    expect(built.spikes).toEqual([{ left: 12, right: 13, bottom: 0, top: 0.5 }]);
    // The gap that the hero fell into is bridged; the spike now kills it instead.
    expect(
      simulate(
        base,
        earth,
        driving(() => ({ right: true })),
      ).ending,
    ).toBe("fell");
    const run = simulate(
      built,
      earth,
      driving(() => ({ right: true })),
    );
    expect(run.coins).toHaveLength(1);
    expect(run.ending).toBe("died");
  });
});

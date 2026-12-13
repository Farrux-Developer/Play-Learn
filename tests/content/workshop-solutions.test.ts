// World Workshop's missions, checked the way the game checks them: the learner's TypeScript compiled
// by the real esbuild, then run through lib/games/workshop/check.ts and judged by
// lib/games/workshop/judge.ts. Every solution wins, no starter does, and neither do the half-fixes
// a learner is likely to try; a few other right answers win too. The measured numbers are in
// docs/superpowers/specs/2026-12-11-world-workshop-design.md, section 3.

import * as esbuild from "esbuild-wasm";
import { afterAll, describe, expect, it } from "vitest";
import { workshopMissions } from "@/content/games/workshop";
import {
  type Box,
  KNOB_VALUES,
  type Piece,
  type PipelineStage,
  type SceneryGroup,
  type Settings,
  type WorkshopGoal,
  pipelineStages,
  sceneryGroups,
  workshopTable,
} from "@/content/workshop-schema";
import {
  type Checked,
  checkBoss,
  checkColliders,
  checkFormula,
  checkLoop,
  checkOrder,
  checkPlace,
  checkShader,
  checkStep,
  checkTune,
  collidersLevel,
  rulesOf,
} from "@/lib/games/workshop/check";
import { deckLevel } from "@/lib/games/workshop/deck";
import { pilot, simulate } from "@/lib/games/workshop/engine";
import { isWon, verdictsOf } from "@/lib/games/workshop/judge";
import { ordersOf } from "@/lib/games/workshop/loop";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxMessages } from "@/tests/helpers/messages";

afterAll(async () => {
  await esbuild.stop();
});

const [
  gravity,
  friction,
  mass,
  formula,
  loopOrder,
  delta,
  fixedStep,
  engineBug,
  feel,
  difficulty,
  rewards,
  camera,
  shader,
  colliders,
  boss,
] = workshopMissions;

// The learner's TypeScript as the worker gets it: compiled by esbuild.
async function js(source: string): Promise<string> {
  const compiled = await compileSource(esbuild, source, "typescript", sandboxMessages.en);
  if (!compiled.ok) throw new Error(compiled.error);

  return compiled.code;
}

// One line of the checklist per goal: whether it holds.
const met = (goals: readonly WorkshopGoal[], result: Checked) =>
  verdictsOf(goals, result.measured).map((verdict) => verdict.met);

// The solution's source with one line changed.
const swap = (source: string, from: string, to: string) => {
  expect(source).toContain(from);
  return source.replace(from, to);
};

describe("the missions", () => {
  it("follow the table: its ids, stations, kinds and goals, in its order", () => {
    expect(workshopMissions.map((mission) => mission.id)).toEqual(
      workshopTable.map((row) => row.id),
    );
    workshopMissions.forEach((mission, index) => {
      const row = workshopTable.at(index);
      expect(mission.kind).toBe(row?.kind);
      expect(mission.station).toBe(row?.station);
      expect(mission.goals).toEqual(row?.goals);
    });
  });

  it("offer only the sliders' own values, and give each code mission its function", () => {
    for (const mission of workshopMissions) {
      if (mission.kind !== "tune") continue;
      for (const side of [mission.starter, mission.solution]) {
        expect(Object.keys(side).sort()).toEqual([...mission.knobs].sort());
        for (const knob of mission.knobs) expect(KNOB_VALUES[knob]).toContain(side[knob]);
      }
    }
    for (const mission of [formula, delta, fixedStep, engineBug]) {
      expect(mission.starter).toContain(`function ${mission.fn}(`);
      expect(mission.solution).toContain(`function ${mission.fn}(`);
    }
  });

  it("keep their key lines in the solution and out of the starter", () => {
    const written = (side: "starter" | "solution") =>
      workshopMissions.map((mission) => {
        switch (mission.kind) {
          case "code":
            return mission[side];
          case "shader":
          case "boss":
            return mission[side].source;
          case "order":
            return mission[side].join(" → ");
          default:
            return JSON.stringify(mission[side]);
        }
      });
    const starters = written("starter");
    const solutions = written("solution");
    workshopMissions.forEach((mission, index) => {
      if (mission.kind !== "code" && mission.kind !== "shader" && mission.kind !== "boss") return;
      for (const line of mission.keyLines) {
        expect(solutions[index], mission.id).toContain(line);
        expect(starters[index], mission.id).not.toContain(line);
      }
    });
  });
});

describe("the Physics station", () => {
  it("1, gravity: the Moon bumps the beam, the Earth and 7 m/s land, so do a few others", () => {
    expect(met(gravity.goals, checkTune(gravity, gravity.starter))).toEqual([false, false]);
    expect(met(gravity.goals, checkTune(gravity, gravity.solution))).toEqual([true, true]);
    expect(met(gravity.goals, checkTune(gravity, { gravity: 9.8, jump: 6 }))).toEqual([
      false,
      true,
    ]);
    const solved = KNOB_VALUES.gravity.flatMap((g) =>
      KNOB_VALUES.jump
        .filter((jump) => isWon(gravity.goals, checkTune(gravity, { gravity: g, jump }).measured))
        .map((jump) => `${String(g)}/${String(jump)}`),
    );
    expect(solved).toEqual(["3.7/3", "3.7/3.5", "9.8/6.5", "9.8/7", "9.8/7.5"]);
  });

  it("2, friction: ice slides off the end, 0.3 stops on the flag, 0.5 stops short", () => {
    expect(met(friction.goals, checkTune(friction, friction.starter))).toEqual([false]);
    expect(met(friction.goals, checkTune(friction, friction.solution))).toEqual([true]);
    expect(met(friction.goals, checkTune(friction, { grip: 0.5, speed: 6 }))).toEqual([false]);
    expect(met(friction.goals, checkTune(friction, { grip: 0.5, speed: 8 }))).toEqual([true]);
  });

  it("3, mass: only a push of 5 m/s² rests the crate on the plate", () => {
    expect(met(mass.goals, checkTune(mass, mass.starter))).toEqual([false, true]);
    expect(met(mass.goals, checkTune(mass, mass.solution))).toEqual([true, true]);
    // A crate too heavy to move: the push is weaker than the deck's grip.
    expect(met(mass.goals, checkTune(mass, { mass: 50, force: 100 }))).toEqual([false, false]);
    const solved = KNOB_VALUES.mass.flatMap((kg) =>
      KNOB_VALUES.force
        .filter((force) => isWon(mass.goals, checkTune(mass, { mass: kg, force }).measured))
        .map((force) => `${String(force)} N / ${String(kg)} kg`),
    );
    expect(solved).toEqual(["50 N / 10 kg", "100 N / 20 kg"]);
  });

  it("4, the formula: √(2gh) climbs every ledge; half of it, or no root, does not", async () => {
    const check = async (source: string) =>
      met(formula.goals, checkFormula(formula, await js(source)));
    expect(await check(formula.starter)).toEqual([false, false]);
    expect(await check(formula.solution)).toEqual([true, true]);
    const root = "Math.sqrt(2 * gravity * height)";
    expect(await check(swap(formula.solution, root, "2 * gravity * height"))).toEqual([
      false,
      false,
    ]);
    // The Earth's gravity written in: the ledges are on the Earth, the hidden cases are not.
    expect(await check(swap(formula.solution, root, "Math.sqrt(2 * 9.8 * height)"))).toEqual([
      false,
      true,
    ]);
    expect(await check(swap(formula.solution, root, "Math.sqrt(2 * height / gravity)"))).toEqual([
      false,
      false,
    ]);
    expect(
      await check(swap(formula.solution, root, "Math.pow(2 * gravity * height, 0.5)")),
    ).toEqual([true, true]);
  });

  it("4, the formula: a missing function and an error are named", async () => {
    expect(checkFormula(formula, await js("function jumpSpeed() { return 1; }")).error).toEqual({
      kind: "missing",
      name: "jumpSpeedFor",
    });
    const thrown = checkFormula(
      formula,
      await js(
        "function jumpSpeedFor(height: number): number { throw new RangeError(String(height)); }",
      ),
    );
    expect(thrown.error).toMatchObject({ kind: "thrown", name: "RangeError" });
  });
});

describe("the Game Loop station", () => {
  it("5, the loop's order: one order of the 24 passes; the starter fails all three", () => {
    const won = (order: readonly PipelineStage[]) =>
      met(loopOrder.goals, checkOrder(loopOrder, order));
    expect(won(loopOrder.starter)).toEqual([false, false, false]);
    expect(won(loopOrder.solution)).toEqual([true, true, true]);
    expect(won(["input", "update", "render", "collide"])).toEqual([true, false, true]);
    expect(won(["update", "input", "collide", "render"])).toEqual([false, true, true]);
    const passing = ordersOf(pipelineStages).filter((order) =>
      isWon(loopOrder.goals, checkOrder(loopOrder, order).measured),
    );
    expect(passing).toEqual([[...pipelineStages]]);
    expect(won(["input", "update", "render"])).toEqual([false, false, false]);
  });

  it("6, delta time: steps of dt land together at 30, 60 and 144 Hz; steps of 1/60 do not", async () => {
    const check = async (source: string) => checkStep(delta, await js(source));
    const starter = await check(delta.starter);
    expect(met(delta.goals, starter)).toEqual([true, false]);
    expect(starter.runs.map((run) => run.landedAt?.toFixed(3))).toEqual([
      "4.067",
      "2.033",
      "0.847",
    ]);
    const solution = await check(delta.solution);
    expect(met(delta.goals, solution)).toEqual([true, true]);
    expect(solution.reference).toBeCloseTo(2.033, 3);
    // Position before speed lands a little later, within the goal: a known right answer.
    const positionFirst = `type Body = { x: number; y: number; vx: number; vy: number };
function move(body: Body, dt: number): void {
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  body.vy -= 9.8 * dt;
}`;
    expect(met(delta.goals, await check(positionFirst))).toEqual([true, true]);
    // dt in the positions only: gravity still comes per frame.
    const half = swap(delta.solution, "body.vy -= 9.8 * dt", "body.vy -= 9.8 / 60");
    expect(met(delta.goals, await check(half))).toEqual([false, false]);
  });

  it("7, a fixed timestep: the accumulator and the clamp; each half-fix fails one goal", async () => {
    const check = async (source: string) => checkLoop(fixedStep, await js(source));
    expect((await check(fixedStep.starter)).measured).toEqual({ steady: false, hitchSteps: 1 });
    expect(met(fixedStep.goals, await check(fixedStep.starter))).toEqual([false, true]);
    expect((await check(fixedStep.solution)).measured).toEqual({ steady: true, hitchSteps: 15 });
    const clamp = "Math.min(elapsed, MAX_FRAME)";
    const noClamp = await check(swap(fixedStep.solution, clamp, "elapsed"));
    expect(noClamp.measured).toEqual({ steady: true, hitchSteps: 120 });
    const dropped = await check(
      swap(
        fixedStep.solution,
        "    state.acc -= STEP;\n  }",
        "    state.acc -= STEP;\n  }\n  state.acc = 0;",
      ),
    );
    expect(met(fixedStep.goals, dropped)).toEqual([false, true]);
    const endless = await check(swap(fixedStep.solution, "state.acc -= STEP", "state.acc += 0"));
    expect(endless.measured).toEqual({ steady: false, hitchSteps: Infinity });
  });

  it("8, the broken engine: fixed it stops at 13.2 m; each bug alone keeps it from the flag", async () => {
    const check = async (source: string) => checkStep(engineBug, await js(source));
    expect(met(engineBug.goals, await check(engineBug.starter))).toEqual([false]);
    const solution = await check(engineBug.solution);
    expect(met(engineBug.goals, solution)).toEqual([true]);
    expect(solution.runs[0]?.x).toBeCloseTo(13.2, 3);
    const bugs: [string, string, string][] = [
      ["body.vy -= GRAVITY * dt", "body.vy += GRAVITY * dt", "flew"],
      ["body.vx - FRICTION * dt", "body.vx - FRICTION", "stopped"],
      ["input.jump && body.onGround", "input.jump || body.onGround", "fell"],
    ];
    for (const [fixed, broken, ending] of bugs) {
      const result = await check(swap(engineBug.solution, fixed, broken));
      expect(met(engineBug.goals, result), broken).toEqual([false]);
      expect(result.runs[0]?.ending, broken).toBe(ending);
    }
  });
});

describe("the Game Design station", () => {
  it("9, game feel: both knobs let the humans through, and a long coyote time opens the pit", () => {
    const check = (settings: Settings) => checkTune(feel, settings);
    expect(check(feel.starter).measured).toEqual({ cleared: 0, pitCrossed: false });
    expect(check(feel.solution).measured).toEqual({ cleared: 10, pitCrossed: false });
    expect(met(feel.goals, check({ coyote: 120, buffer: 0 }))).toEqual([false, true]);
    expect(met(feel.goals, check({ coyote: 0, buffer: 120 }))).toEqual([false, true]);
    expect(met(feel.goals, check({ coyote: 300, buffer: 120 }))).toEqual([true, false]);
    expect(met(feel.goals, check({ coyote: 80, buffer: 40 }))).toEqual([true, true]);
  });

  it("10, the difficulty curve: the solution passes all five; the starter's wall does not", () => {
    const check = (settings: Settings) => checkTune(difficulty, settings);
    const solution = check(difficulty.solution);
    expect(met(difficulty.goals, solution)).toEqual([true, true, true, true, true]);
    expect(solution.measured.sectionDeaths).toEqual([5, 9, 9, 16]);
    expect(met(difficulty.goals, check(difficulty.starter))).toEqual([
      false,
      true,
      true,
      false,
      false,
    ]);
    expect(met(difficulty.goals, check({ ...difficulty.solution, checkpoints: 0 }))[0]).toBe(false);
    const falling = { ...difficulty.solution, gap1: 2, gap2: 2, gap3: 1.5, gap4: 1 };
    expect(met(difficulty.goals, check(falling))[3]).toBe(false);
    const wall = met(
      difficulty.goals,
      check({ ...difficulty.solution, gap2: 1, gap3: 1, gap4: 3 }),
    );
    expect([wall[0], wall[4]]).toEqual([false, false]);
  });

  it("11, rewards: the solution's trail leads out; the starter's to the dead end", () => {
    const coin = (column: number, row: number): Piece => ({ kind: "coin", column, row, turn: 0 });
    expect(met(rewards.goals, checkPlace(rewards, rewards.starter))).toEqual([true, false, true]);
    expect(met(rewards.goals, checkPlace(rewards, rewards.solution))).toEqual([true, true, true]);
    // Two coins also lead out, but too far apart to read as a trail.
    expect(met(rewards.goals, checkPlace(rewards, [coin(5, 2), coin(1, 8)]))).toEqual([
      true,
      true,
      false,
    ]);
    // A coin out of reach, over the dead end's wall.
    expect(met(rewards.goals, checkPlace(rewards, [...rewards.solution, coin(21, 6)]))[0]).toBe(
      false,
    );
    expect(met(rewards.goals, checkPlace(rewards, []))).toEqual([false, false, true]);
  });
});

describe("the 3D Studio station", () => {
  it("12, the camera: the starter loses the flag and snaps; a rigid or far camera fails", () => {
    const check = (settings: Settings) => met(camera.goals, checkTune(camera, settings));
    expect(check(camera.starter)).toEqual([false, false, true]);
    expect(check(camera.solution)).toEqual([true, true, true]);
    expect(check({ ...camera.solution, smoothing: 1 })).toEqual([true, false, true]);
    expect(check({ ...camera.solution, distance: 25 })).toEqual([true, true, false]);
    expect(check({ ...camera.solution, distance: 14 })).toEqual([false, true, true]);
  });

  it("13, the shader: rings that drift out, and a low light; the near misses fail", async () => {
    const check = async (source: string, light = shader.solution.light) =>
      met(shader.goals, checkShader(shader, { source: await js(source), light }));
    const { source } = shader.solution;
    expect(await check(shader.starter.source, shader.starter.light)).toEqual([false, false]);
    expect(await check(source)).toEqual([true, true]);
    expect(await check(source, shader.starter.light)).toEqual([true, false]);
    const wave = "12 * d - 3 * t";
    expect(await check(swap(source, wave, "12 * d"))).toEqual([false, true]);
    expect(await check(swap(source, wave, "12 * d + 3 * t"))).toEqual([false, true]);
    expect(await check(swap(source, "2 * Math.hypot", "Math.hypot"))).toEqual([false, true]);
    expect(await check(swap(source, "0.5 + 0.5 * Math.sin", "Math.sin"))).toEqual([false, true]);
    const sqrt = swap(
      source,
      "Math.hypot(u - 0.5, v - 0.5)",
      "Math.sqrt((u - 0.5) ** 2 + (v - 0.5) ** 2)",
    );
    expect(await check(sqrt)).toEqual([true, true]);
  });

  it("14, colliders: every collider fixed and two platforms placed; any one left fails", () => {
    const check = (draft: typeof colliders.solution) =>
      met(colliders.goals, checkColliders(colliders, draft));
    expect(check(colliders.starter)).toEqual([false, false]);
    expect(check(colliders.solution)).toEqual([true, true]);
    expect(check({ ...colliders.solution, pieces: [] })).toEqual([false, true]);
    expect(check({ ...colliders.starter, pieces: colliders.solution.pieces })).toEqual([
      false,
      false,
    ]);
    const fixed = colliders.solution.colliders;
    const wrong = colliders.starter.colliders;
    for (const index of [0, 2, 3]) {
      const one = fixed.map((box, at) => (at === index ? (wrong[at] ?? box) : box));
      expect(check({ ...colliders.solution, colliders: one }), String(index)).toEqual([
        false,
        false,
      ]);
    }
    // A collider stretched over the first gap as an invisible bridge gets there, off its mesh.
    const bridge: Box[] = fixed.map((box, at) => (at === 0 ? { ...box, right: 9 } : box));
    const piecesBeyond = colliders.solution.pieces.slice(1);
    expect(check({ colliders: bridge, pieces: piecesBeyond })).toEqual([true, false]);
    // The colliders change the level and nothing else: the meshes and the goal stay.
    const level = collidersLevel(colliders, colliders.solution);
    expect(level.solids.slice(0, 4).map((solid) => solid.mesh)).toEqual(fixed);
  });
});

describe("the boss, the Lag", () => {
  // The settings the stations' solutions save, which the sample game plays by.
  const settings: Settings = {
    ...gravity.solution,
    ...friction.solution,
    ...feel.solution,
    ...camera.solution,
  };
  const level = deckLevel(boss.sample);
  const rules = rulesOf(boss.rules, settings);
  const recorded = level === null ? null : simulate(level, rules, pilot(boss.sample.pilot));
  const game = { deck: boss.sample, settings, script: recorded?.script ?? null };
  const check = async (source: string, instanced: readonly SceneryGroup[]) =>
    checkBoss(boss, { source: await js(source), instanced }, game);

  it("plays the sample by the stations' settings, and its recorded run reaches the flag", () => {
    expect(level).not.toBeNull();
    expect(rules).toEqual({
      gravity: 9.8,
      jump: 7,
      run: 6,
      friction: 0.3 * 9.8,
      coyote: 0.12,
      buffer: 0.12,
    });
    expect(recorded?.ending).toBe("reached");
    expect(recorded?.jumps.map((jump) => jump.x.toFixed(1))).toEqual(["6.9", "15.9"]);
  });

  it("lends the starters' settings to a mission not done yet", () => {
    expect(boss.rules).toEqual(
      rulesOf(gravity.rules, { ...gravity.starter, ...friction.starter, ...feel.starter }),
    );
  });

  it("fails the starter on every goal but the level's own", async () => {
    const result = await check(boss.starter.source, boss.starter.instanced);
    expect(met(boss.goals, result)).toEqual([true, false, false, false]);
    expect(result.measured.attack).toMatchObject({ drawCalls: 1173, shared: 0 });
  });

  it("passes the solution: no allocation, 11 draw calls, and the run holds under attack", async () => {
    const result = await check(boss.solution.source, boss.solution.instanced);
    expect(met(boss.goals, result)).toEqual([true, true, true, true]);
    expect(result.measured.attack).toEqual({
      afterWarmup: 0,
      shared: 0,
      invalid: 0,
      drawCalls: 11,
    });
  });

  it("fails each fix alone, and the pools that only look like pools", async () => {
    const { source } = boss.solution;
    expect(met(boss.goals, await check(source, []))).toEqual([true, true, false, false]);
    expect(met(boss.goals, await check(boss.starter.source, sceneryGroups))).toEqual([
      true,
      false,
      true,
      false,
    ]);
    // Only the big groups instanced: the coins' 54 draw calls are still too many.
    expect(met(boss.goals, await check(source, ["projectiles", "particles"]))[2]).toBe(false);
    // A pool that never takes its objects back makes a new one each time.
    const noRelease = swap(source, "      free.push(projectile);\n", "");
    expect(met(boss.goals, await check(noRelease, sceneryGroups))[1]).toBe(false);
    // One object handed to every projectile.
    const sharing = swap(source, "free.pop() ?? make()", "free[0] ?? (free[0] = make())");
    expect(met(boss.goals, await check(sharing, sceneryGroups))[1]).toBe(false);
    // Objects made without the factory are allocations too.
    const literal = swap(source, "free.pop() ?? make()", "{ x: 0, y: 0, vx: 0, vy: 0, life: 0 }");
    expect(met(boss.goals, await check(literal, sceneryGroups))[1]).toBe(false);
  });

  it("names a pool without its methods, and a game nobody can beat", async () => {
    const empty = await check("function createPool() { return {}; }", sceneryGroups);
    expect(empty.error).toMatchObject({ kind: "thrown", name: "TypeError" });
    expect(empty.measured.beatable).toBe(true);
    const unplayed = checkBoss(
      boss,
      { source: await js(boss.solution.source), instanced: sceneryGroups },
      { ...game, script: null },
    );
    // The solver finds no way through jumps this tight, and there is no recorded run.
    expect(met(boss.goals, unplayed)).toEqual([false, true, true, false]);
  });
});

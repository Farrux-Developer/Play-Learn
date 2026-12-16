// A World Workshop mission checked (docs/superpowers/specs/2026-12-11-world-workshop-design.md,
// sections 3 and 4): a mission's data and the learner's draft in, what the engines measured out,
// for the judge (lib/games/workshop/judge.ts) to turn into the checklist. One function per kind of
// mission. Code arrives as JavaScript, already compiled from the learner's TypeScript by the
// sandbox's esbuild, and becomes functions through lib/games/compile.ts, in strict mode, afresh for
// every run, so state the code keeps starts over each time.
//
// Pure and deterministic: the worker runs it after the sandbox's lock-down (step K6), the page runs
// the slider, ordering and placement missions, and Node runs every one in the tests. An error the
// learner's code makes is returned, never thrown.

import {
  type BossMission,
  type CollidersMission,
  type FormulaMission,
  type InputScript,
  type LoopMission,
  type OrderMission,
  type Piece,
  type Pilot,
  type PipelineStage,
  type PlaceMission,
  type Rules,
  type SceneryGroup,
  type Settings,
  type ShaderMission,
  type StepMission,
  TICK_RATE,
  type TuneMission,
  type WorkshopGoal,
  type WorkshopLevel,
  pipelineStages,
  sceneryGroups,
} from "@/content/workshop-schema";
import { type CodeError, call, codeErrorOf, compile } from "@/lib/games/compile";
import {
  crowdOf,
  curveLevel,
  human,
  humansOf,
  jumpPointsOf,
  sweep,
  walkPit,
} from "@/lib/games/workshop/bots";
import { chaseOf, framingOf } from "@/lib/games/workshop/camera";
import { type Pool, type Projectile, attack, stuttered } from "@/lib/games/workshop/cost";
import { type Deck, deckLevel, sceneryOf } from "@/lib/games/workshop/deck";
import {
  CRATE_GRIP,
  type Move,
  type Run,
  colliderOf,
  controls,
  pilot,
  reachedGoal,
  replay,
  simulate,
  withPieces,
} from "@/lib/games/workshop/engine";
import {
  type Measured,
  colliderOffOf,
  ledgeMissOf,
  measureRuns,
  measureSweep,
  measureTraces,
  plateOffOf,
  spacingOf,
} from "@/lib/games/workshop/judge";
import {
  type FrameFunction,
  type TraceRun,
  pipelineOutcome,
  runTrace,
  traceOf,
} from "@/lib/games/workshop/loop";
import { explore, followCoins, solve } from "@/lib/games/workshop/reach";
import { compare, contrastAt } from "@/lib/games/workshop/shade";

// What a check gives back: the measures, the runs the scene can replay (the ghost's, one per rate;
// the bots', the cheat pit's walker last), the moment the rules done right land at, when the mission compares times, and the error the
// learner's code made (with nothing measured).
export type Checked = {
  measured: Measured;
  runs: Run[];
  reference: number | null;
  error: CodeError | null;
  // workshop-fixed-step: the game as each steady trace of frames ran it.
  traces?: TraceRun[];
};

const checked = (measured: Measured, runs: Run[] = [], reference: number | null = null) => ({
  measured,
  runs,
  reference,
  error: null,
});

const failed = (error: unknown, measured: Measured = {}): Checked => ({
  measured,
  runs: [],
  reference: null,
  error: codeErrorOf(error),
});

// A goal of the mission's, by its kind.
function goalOf<Kind extends WorkshopGoal["kind"]>(
  goals: readonly WorkshopGoal[],
  kind: Kind,
): Extract<WorkshopGoal, { kind: Kind }> | undefined {
  return goals.find((goal): goal is Extract<WorkshopGoal, { kind: Kind }> => goal.kind === kind);
}

// How much grip slows the hero: grip × the Earth's gravity, every second (Physics Lab's).
const GRIP_TO_FRICTION = 9.8;

// The rules once the settings are in: the sliders of the Physics station and of game feel. The
// others (the crate, the curve, the camera, the light) are not rules of the hero.
export function rulesOf(rules: Rules, settings: Settings): Rules {
  return {
    gravity: settings.gravity ?? rules.gravity,
    jump: settings.jump ?? rules.jump,
    run: settings.speed ?? rules.run,
    friction: settings.grip === undefined ? rules.friction : settings.grip * GRIP_TO_FRICTION,
    coyote: settings.coyote === undefined ? rules.coyote : settings.coyote / 1000,
    buffer: settings.buffer === undefined ? rules.buffer : settings.buffer / 1000,
  };
}

// ---------------------------------------------------------------------------------------------
// The slider missions: gravity, friction, mass, game feel, the difficulty curve and the camera.

export function checkTune(mission: TuneMission, settings: Settings): Checked {
  const knobs = { ...mission.starter, ...settings };
  const rules = rulesOf(mission.rules, knobs);
  const { level } = mission;

  // workshop-feel: the humans over the ledges, then the cheat pit's walker.
  if (mission.humans !== undefined) {
    const points = jumpPointsOf(level);
    const runs = humansOf(mission.humans.seed, mission.humans.count).map((bot) =>
      simulate(level, rules, human(bot, points, rules), { maxSeconds: mission.maxSeconds }),
    );
    const measured: Measured = { cleared: runs.filter((run) => reachedGoal(level, run)).length };
    if (mission.pit !== undefined) {
      const walk = walkPit(level, rules, mission.pit, true);
      measured.pitCrossed = walk.ending === "reached";
      runs.push(walk);
    }

    return checked(measured, runs);
  }

  // workshop-difficulty: the level is built from the curve's sliders, and the bots play it.
  if (mission.bots !== undefined) {
    const curve = curveLevel(knobs, rules);
    const options = {
      lives: mission.lives,
      checkpoints: knobs.checkpoints ?? 0,
      enemySpeed: knobs.enemySpeed ?? 1,
      maxSeconds: mission.maxSeconds,
    };
    const runs = sweep(curve, rules, mission.bots, options);

    return checked(
      measureSweep(runs, (curve.sections?.length ?? 0) + 1),
      crowdOf(curve, rules, mission.bots, options).map(({ run }) => run),
    );
  }

  // workshop-camera: the recorded ghost run, filmed by the chase camera.
  if (mission.script !== undefined) {
    const run = simulate(level, rules, replay(mission.script));

    return checked({ framing: framingOf(level, run.frames, chaseOf(knobs)) }, [run]);
  }

  const drive = pilot(mission.pilot ?? { jumps: [], brakeAt: 0 });

  // workshop-mass: the hero pushes the crate, which slides on to the plate, or not.
  if (knobs.mass !== undefined && knobs.force !== undefined) {
    const push = { mass: knobs.mass, force: knobs.force };
    const run = simulate(level, rules, drive, { push });

    return checked(
      {
        plateOff: plateOffOf(level, run),
        accel: push.force / push.mass - CRATE_GRIP * rules.gravity,
      },
      [run],
    );
  }

  const run = simulate(level, rules, drive);

  return checked(measureRuns(level, [run]), [run]);
}

// ---------------------------------------------------------------------------------------------
// The code missions.

// workshop-formula's ledges: the hero stands at the foot of a ledge `height` high and jumps at once.
export function ledgeLevel(height: number): WorkshopLevel {
  return {
    width: 12,
    height: height + 5,
    solids: [
      { mesh: { left: 0, right: 5, bottom: -1, top: 0 } },
      { mesh: { left: 5, right: 10, bottom: -1, top: height } },
    ],
    start: { x: 4.7, y: 0 },
    goal: { solid: 1, left: 5, right: 10, rest: false },
  };
}
const LEDGE_PILOT: Pilot = { jumps: [0], brakeAt: 5 };

// The right jump speed for a height, which the hidden cases compare with.
const jumpSpeed = (height: number, gravity: number) => Math.sqrt(2 * gravity * height);

export function checkFormula(mission: FormulaMission, source: string): Checked {
  const cases = goalOf(mission.goals, "cases");
  const ledges = goalOf(mission.goals, "ledges");
  // `toBeCloseTo`'s rule: closer than half a unit of the last digit.
  const tolerance = 10 ** -(cases?.digits ?? 3) / 2;
  try {
    const speedOf = (height: number, gravity: number) => {
      const speed = call(compile(source, [mission.fn]), mission.fn, height, gravity);
      return typeof speed === "number" ? speed : Number.NaN;
    };
    const right = mission.cases.filter(
      ({ height, gravity }) =>
        Math.abs(speedOf(height, gravity) - jumpSpeed(height, gravity)) < tolerance,
    ).length;
    const heights = ledges?.heights ?? [];
    const runs = heights.map((height) =>
      simulate(
        ledgeLevel(height),
        { ...mission.rules, jump: speedOf(height, mission.rules.gravity) },
        pilot(LEDGE_PILOT),
      ),
    );

    return checked(
      { cases: { right, total: mission.cases.length }, ledgeMiss: ledgeMissOf(runs, heights) },
      runs,
    );
  } catch (error) {
    return failed(error);
  }
}

// workshop-delta (`move`, the engine setting the speeds) and workshop-engine-bug (`update`, the
// hero's whole rules): the ghost at each of the mission's rates, and, when there are several, the
// moment the rules done right land at TICK_RATE.
export function checkStep(mission: StepMission, source: string): Checked {
  const { level, rules } = mission;
  const reference =
    mission.rates.length > 1
      ? simulate(level, rules, pilot(mission.pilot), { rate: TICK_RATE, frames: false }).landedAt
      : null;
  try {
    const runs = mission.rates.map((rate) => {
      const functions = compile(source, [mission.fn]);
      const move: Move =
        mission.fn === "move"
          ? controls(rules, (body, dt) => {
              call(functions, "move", body, dt);
            })
          : (body, input, dt) => {
              call(functions, "update", body, input, dt);
            };

      return simulate(level, rules, pilot(mission.pilot), { rate, move });
    });

    return checked(measureRuns(level, runs, reference), runs, reference);
  } catch (error) {
    return failed(error);
  }
}

// workshop-fixed-step: `frame(state, elapsed)` over each steady trace and the hitch, each on a
// fresh state and a fresh compile.
export function checkLoop(mission: LoopMission, source: string): Checked {
  try {
    const frameOf = (): FrameFunction => {
      const functions = compile(source, [mission.fn]);
      return (state, elapsed) => {
        call(functions, "frame", state, elapsed);
      };
    };
    const traces = mission.traces.map((spec) => runTrace(frameOf(), traceOf(spec)));

    return {
      ...checked(measureTraces(traces, runTrace(frameOf(), traceOf(mission.hitch)))),
      traces,
    };
  } catch (error) {
    return failed(error);
  }
}

// ---------------------------------------------------------------------------------------------
// The ordering board, the placement grid, the shader and the colliders.

// workshop-loop-order: the four blocks in the learner's order, each once.
export function checkOrder(mission: OrderMission, order: readonly PipelineStage[]): Checked {
  const complete =
    order.length === pipelineStages.length &&
    pipelineStages.every((stage) => order.includes(stage));
  if (!complete) return checked({});
  const { latency, sink, fellThrough } = pipelineOutcome(order, mission.drop, mission.plank);

  return checked({ pipeline: { latency, sink, fellThrough } });
}

// The pieces a mission's palette offers, at most `limit` of them, in the order placed.
const allowed = (pieces: readonly Piece[], palette: readonly Piece["kind"][], limit: number) =>
  pieces.filter((piece) => palette.includes(piece.kind)).slice(0, limit);

// workshop-rewards: the coins placed; which the hero can reach, and where the coin bot ends.
export function checkPlace(mission: PlaceMission, pieces: readonly Piece[]): Checked {
  const level = withPieces(mission.level, allowed(pieces, mission.palette, mission.limit));
  const coins = level.coins ?? [];
  const reach = explore(level, mission.rules);
  const trail = followCoins(level, mission.rules);

  return checked(
    {
      coinsReached: {
        right: coins.filter((_, index) => reach.coins.has(index)).length,
        total: coins.length,
      },
      exited: trail.run.ending === "exited",
      spacing: spacingOf(coins, trail.order),
    },
    [trail.run],
  );
}

// workshop-shader: the learner's `fragment` sampled against the target, and the light's contrast.
export function checkShader(
  mission: ShaderMission,
  draft: { source: string; light: number },
): Checked {
  const pattern = goalOf(mission.goals, "pattern");
  const contrast = contrastAt(draft.light);
  try {
    const functions = compile(draft.source, ["fragment"]);
    const comparison = compare(
      (u, v, t) => call(functions, "fragment", u, v, t),
      mission.pattern,
      pattern?.samples ?? 32,
      pattern?.times ?? [0],
    );
    const { meanError, maxError, invalid } = comparison;

    return checked({ pattern: { meanError, maxError, invalid }, contrast });
  } catch (error) {
    return failed(error, { contrast });
  }
}

// workshop-colliders: the level with the learner's colliders, one per solid in order, and at most
// `missing` platforms placed; the ghost plays it.
export function collidersLevel(
  mission: CollidersMission,
  draft: CollidersMission["starter"],
): WorkshopLevel {
  const solids = mission.level.solids.map((solid, index) => ({
    mesh: solid.mesh,
    collider: draft.colliders.at(index) ?? colliderOf(solid),
  }));

  return withPieces(
    { ...mission.level, solids },
    allowed(draft.pieces, ["platform"], mission.missing),
  );
}

export function checkColliders(
  mission: CollidersMission,
  draft: CollidersMission["starter"],
): Checked {
  const level = collidersLevel(mission, draft);
  const run = simulate(level, mission.rules, pilot(mission.pilot));

  return checked({ ...measureRuns(level, [run]), colliderOff: colliderOffOf(level) }, [run]);
}

// ---------------------------------------------------------------------------------------------
// The boss.

// The learner's pool as the cost model calls it: its methods called on it, so a class works too.
function poolOf(value: unknown): Pool {
  const methods = (typeof value === "object" && value !== null ? value : {}) as {
    acquire?: unknown;
    release?: unknown;
  };

  return {
    acquire: () => {
      if (typeof methods.acquire !== "function") throw new TypeError("acquire is not a function");
      return Reflect.apply(methods.acquire, methods, []) as Projectile;
    },
    release: (projectile) => {
      if (typeof methods.release !== "function") throw new TypeError("release is not a function");
      Reflect.apply(methods.release, methods, [projectile]);
    },
  };
}

// Ticks the attack runs past the winning run's end.
const ATTACK_TAIL = 60;
// The longest recorded run the check replays, in seconds.
const RECORD_SECONDS = 120;

// A published game and how it was beaten: the deck, the settings it plays by, and the run the
// learner recorded in the Game view (null when there is none, and the solver is asked instead).
export type Published = { deck: Deck; settings: Settings; script: InputScript | null };

// workshop-time-boss: whether the game can be beaten, the Lag's attack on the learner's pool and
// instancing, and the winning run replayed through the attack's stutter.
export function checkBoss(
  mission: BossMission,
  draft: { source: string; instanced: readonly SceneryGroup[] },
  game: Published,
): Checked {
  const level = deckLevel(game.deck);
  const rules = rulesOf(mission.rules, game.settings);
  const recorded =
    level === null || game.script === null
      ? null
      : simulate(level, rules, replay(game.script), { maxSeconds: RECORD_SECONDS });
  const route =
    level === null || (recorded !== null && reachedGoal(level, recorded))
      ? null
      : solve(level, rules);
  const winning =
    recorded !== null && level !== null && reachedGoal(level, recorded)
      ? { script: game.script ?? [], ticks: recorded.ticks }
      : route;
  const beatable = winning !== null;
  const allocations = goalOf(mission.goals, "allocations");
  const warmup = allocations?.warmup ?? 0;
  try {
    const functions = compile(draft.source, ["createPool"]);
    const run = attack((make) => poolOf(call(functions, "createPool", make)), {
      seed: mission.attack.seed,
      projectiles: allocations?.projectiles ?? 0,
      ticks: warmup + (winning?.ticks ?? 0) + ATTACK_TAIL,
      warmup,
      scenery: sceneryOf(game.deck.pieces, mission.attack.waves),
      instanced: draft.instanced.filter((group) => sceneryGroups.includes(group)),
    });
    const attacked =
      level === null || winning === null
        ? null
        : simulate(level, rules, replay(stuttered(winning.script, run.frames)), {
            maxSeconds: (winning.ticks + ATTACK_TAIL) / TICK_RATE,
          });
    const { afterWarmup, shared, invalid, drawCalls } = run;

    return checked(
      {
        beatable,
        attack: { afterWarmup, shared, invalid, drawCalls },
        underAttack: level !== null && attacked !== null && reachedGoal(level, attacked),
      },
      attacked === null ? [] : [attacked],
    );
  } catch (error) {
    return failed(error, { beatable });
  }
}

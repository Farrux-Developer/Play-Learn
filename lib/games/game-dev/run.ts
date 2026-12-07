// A stage of Physics Lab, run: its course with the learner's settings or the learner's code, at
// each of its rates. Pure; the code stages run it in a worker (lab.worker.ts), the slider stages
// on the page, and Node in the tests.

import type { CodeStage, Settings, TuneStage } from "@/content/games/game-dev";
import { type CodeError, call, codeErrorOf, compile } from "@/lib/games/compile";
import {
  type Body,
  type Move,
  type Rules,
  type Run,
  controls,
  movement,
  simulate,
} from "@/lib/games/game-dev/physics";

export type StageRun = {
  runs: Run[];
  error: CodeError | null;
  // When the rules done right first land on the goal's platform, for a stage that compares times.
  reference: number | null;
};

// How much grip slows the robot down: grip × the Earth's gravity, every second.
const GRIP_TO_FRICTION = 9.8;

// The rules of a slider stage once the learner's settings are in.
function rulesOf(stage: TuneStage, settings: Settings): Rules {
  return {
    gravity: settings.gravity ?? stage.rules.gravity,
    jump: settings.jump ?? stage.rules.jump,
    run: settings.speed ?? stage.rules.run,
    friction: settings.grip === undefined ? stage.rules.friction : settings.grip * GRIP_TO_FRICTION,
  };
}

export function runTune(stage: TuneStage, settings: Settings): StageRun {
  return {
    runs: [simulate(stage.course, movement(rulesOf(stage, settings)))],
    error: null,
    reference: null,
  };
}

export function runCode(stage: CodeStage, source: string): StageRun {
  const reference =
    stage.rates.length > 1 ? simulate(stage.course, movement(stage.rules), 60).landedAt : null;
  try {
    const functions = compile(source, [stage.fn]);
    const move: Move =
      stage.fn === "move"
        ? controls(stage.rules, (body: Body, dt: number) => {
            call(functions, "move", body, dt);
          })
        : (body, input, dt) => {
            call(functions, "update", body, { ...input }, dt);
          };
    const runs = stage.rates.map((rate) => simulate(stage.course, move, rate));

    return { runs, error: null, reference };
  } catch (error) {
    return { runs: [], error: codeErrorOf(error), reference };
  }
}

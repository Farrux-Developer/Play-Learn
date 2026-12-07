// Every stage of Physics Lab, played: no starter reaches the goal, every solution does, and the
// numbers the words promise hold.

import { describe, expect, it } from "vitest";
import { KNOB_VALUES, type Settings, physicsStages } from "@/content/games/game-dev";
import { problemsOf, progressOf } from "@/lib/games/game-dev/judge";
import { runCode, runTune } from "@/lib/games/game-dev/run";
import { parseSettings, settingsKey } from "@/lib/games/game-dev/source";

const [gravity, friction, frameRate, boss] = physicsStages;

const tune = (stage: typeof gravity, settings: Settings) =>
  problemsOf(stage, runTune(stage, settings));

describe("stage 1, gravity", () => {
  it("starts on the Moon, where the robot hits the beam", () => {
    const problems = tune(gravity, gravity.starter);
    expect(problems.map((problem) => problem.kind === "run" && problem.outcome.kind)).toContain(
      "bonked",
    );
  });

  it("is solved by the Earth and a jump of 7 m/s", () => {
    expect(tune(gravity, gravity.solution)).toEqual([]);
    expect(progressOf(gravity, runTune(gravity, gravity.solution)).done).toBe(100);
  });

  it("has more than one answer, and none on the Moon or Jupiter", () => {
    const solved = KNOB_VALUES.gravity.flatMap((g) =>
      KNOB_VALUES.jump
        .filter((jump) => tune(gravity, { gravity: g, jump }).length === 0)
        .map((jump) => `${String(g)}/${String(jump)}`),
    );
    expect(solved.length).toBeGreaterThan(1);
    expect(solved.some((pair) => pair.startsWith("1.6/") || pair.startsWith("24.8/"))).toBe(false);
  });
});

describe("stage 2, friction", () => {
  it("starts on ice, where the robot slides off the end", () => {
    const problem = tune(friction, friction.starter).at(0);
    expect(problem?.kind === "run" && problem.outcome.kind).toBe("fellLong");
  });

  it("is solved by the solution, and stops short with too much grip", () => {
    expect(tune(friction, friction.solution)).toEqual([]);
    const problem = tune(friction, { grip: 0.5, speed: 6 }).at(0);
    expect(problem?.kind === "run" && problem.outcome.kind).toBe("short");
  });
});

describe("stage 3, frame rate", () => {
  it("starts with per-frame steps that land at different moments", () => {
    const result = runCode(frameRate, frameRate.starter);
    expect(result.error).toBeNull();
    const kinds = problemsOf(frameRate, result).map((problem) =>
      problem.kind === "run" ? [problem.rate, problem.outcome.kind] : null,
    );
    expect(kinds).toEqual([
      [30, "late"],
      [120, "early"],
    ]);
  });

  it("is solved by steps of dt, at every rate", () => {
    const result = runCode(frameRate, frameRate.solution);
    expect(result.runs.map((run) => run.rate)).toEqual([30, 60, 120]);
    expect(problemsOf(frameRate, result)).toEqual([]);
  });

  it("explains a function it does not find and an error it throws", () => {
    expect(problemsOf(frameRate, runCode(frameRate, "function walk() {}"))).toEqual([
      { kind: "missing", name: "move" },
    ]);
    const thrown = problemsOf(
      frameRate,
      runCode(frameRate, "function move(body) { body.speed.x = 1; }"),
    ).at(0);
    expect(thrown?.kind).toBe("thrown");
  });
});

describe("the boss, a broken engine", () => {
  it("starts broken, and the solution reaches the flag", () => {
    expect(problemsOf(boss, runCode(boss, boss.starter))).not.toEqual([]);
    expect(progressOf(boss, runCode(boss, boss.starter)).done).toBe(0);
    expect(problemsOf(boss, runCode(boss, boss.solution))).toEqual([]);
  });

  it("fails with any one of its three fixes left out", () => {
    const fixes = [
      ["body.vy += GRAVITY * dt", "body.vy -= GRAVITY * dt"],
      ["body.vx - FRICTION)", "body.vx - FRICTION * dt)"],
      ["input.jump || body.onGround", "input.jump && body.onGround"],
    ] as const;
    fixes.forEach((_, left) => {
      const source = fixes.reduce(
        (code, [broken, fixed], index) => (index === left ? code : code.replace(broken, fixed)),
        boss.starter,
      );
      expect(source, `all but fix ${String(left)}`).not.toBe(boss.starter);
      expect(problemsOf(boss, runCode(boss, source)), `all but fix ${String(left)}`).not.toEqual(
        [],
      );
    });
  });
});

describe("parseSettings", () => {
  it("reads back only the values the sliders offer", () => {
    expect(parseSettings(settingsKey({ gravity: 9.8, jump: 7 }), gravity)).toEqual({
      gravity: 9.8,
      jump: 7,
    });
    expect(parseSettings('{"gravity":5,"jump":"7","grip":0.3}', gravity)).toEqual(gravity.starter);
    expect(parseSettings("not json", gravity)).toEqual(gravity.starter);
    expect(parseSettings(undefined, friction)).toEqual(friction.starter);
  });
});

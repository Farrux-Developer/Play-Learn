import { describe, expect, it } from "vitest";
import {
  type Action,
  BOSS_POINTS,
  MODULE_POINTS,
  type Session,
  isBossAwake,
  isBossBeaten,
  isPortalOpen,
  lobby,
  reduce,
  stageRules,
} from "@/lib/game/session";

const play = (session: Session, ...actions: Action[]) => actions.reduce(reduce, session);
const started = (stage = 1) => reduce(lobby, { type: "start", island: "web", stage });
const solve = (session: Session, index: number) =>
  play(
    session,
    { type: "touch-module", index },
    { type: "check", isRight: true },
    { type: "close" },
  );
// Every module of the stage, each at the first attempt.
const allModules = (session: Session) =>
  Array.from({ length: stageRules[session.stage - 1].modules }, (_, index) => index).reduce(
    solve,
    session,
  );

describe("starting", () => {
  it("begins a stage with nothing kept and no score", () => {
    const session = started();

    expect(session.phase).toBe("playing");
    expect([session.island, session.stage, session.score, session.kept.length]).toEqual([
      "web",
      1,
      0,
      0,
    ]);
  });

  it("refuses a stage that does not exist, and a run without an island", () => {
    expect(reduce(lobby, { type: "start", island: "web", stage: 4 })).toBe(lobby);
    expect(reduce(lobby, { type: "start", island: "web", stage: 0 })).toBe(lobby);
    expect(reduce(lobby, { type: "start", island: "", stage: 1 })).toBe(lobby);
  });

  it("asks for two, two and one module, and puts the boss on the last stage", () => {
    expect(stageRules).toEqual([
      { modules: 2, bossPhases: 0 },
      { modules: 2, bossPhases: 0 },
      { modules: 1, bossPhases: 2 },
    ]);
  });
});

describe("a module", () => {
  it("opens its challenge and stops the stage", () => {
    const session = reduce(started(), { type: "touch-module", index: 1 });

    expect(session.phase).toBe("challenge");
    expect(session.opened).toEqual({ kind: "module", index: 1 });
    expect([session.attempts, session.verdict]).toEqual([0, null]);
  });

  it("does not open when it does not exist, is kept, or the stage is not being played", () => {
    const session = started();

    expect(reduce(session, { type: "touch-module", index: 2 })).toBe(session);
    expect(reduce(session, { type: "touch-module", index: 0.5 })).toBe(session);
    const kept = solve(session, 0);
    expect(reduce(kept, { type: "touch-module", index: 0 })).toBe(kept);
    const paused = reduce(session, { type: "pause" });
    expect(reduce(paused, { type: "touch-module", index: 0 })).toBe(paused);
  });

  it("is kept when solved at once, for the full points", () => {
    const session = solve(started(), 0);

    expect(session.phase).toBe("playing");
    expect(session.kept).toEqual([0]);
    expect(session.score).toBe(MODULE_POINTS.first);
  });

  it("stays after a wrong attempt, which costs nothing and can be tried again", () => {
    const wrong = play(
      started(),
      { type: "touch-module", index: 0 },
      { type: "check", isRight: false },
    );

    expect(wrong.verdict).toBe("wrong");
    expect(wrong.score).toBe(0);
    // A second check waits for "try again".
    expect(reduce(wrong, { type: "check", isRight: true })).toBe(wrong);

    const later = play(wrong, { type: "retry" }, { type: "check", isRight: true });
    expect(later.verdict).toBe("right");
    expect(later.score).toBe(MODULE_POINTS.later);
  });

  it("stays where it was when the learner walks away from a wrong attempt", () => {
    const left = play(
      started(),
      { type: "touch-module", index: 0 },
      { type: "check", isRight: false },
      { type: "close" },
    );

    expect(left.phase).toBe("playing");
    expect(left.kept).toEqual([]);
    expect(left.opened).toBeNull();
  });

  it("counts every verdict, so that the scene sees each one once", () => {
    const session = play(
      started(),
      { type: "touch-module", index: 0 },
      { type: "check", isRight: false },
      { type: "retry" },
      { type: "check", isRight: true },
    );

    expect(session.verdicts).toBe(2);
  });
});

describe("the portal", () => {
  it("opens with every module of a stage without a boss", () => {
    const session = solve(started(), 0);

    expect(isPortalOpen(session)).toBe(false);
    expect(reduce(session, { type: "enter-portal" })).toBe(session);
    expect(isPortalOpen(solve(session, 1))).toBe(true);
  });

  it("wins the stage, and leads to the next one, which starts empty", () => {
    const won = reduce(allModules(started()), { type: "enter-portal" });
    expect(won.phase).toBe("level-won");

    const next = reduce(won, { type: "next-stage" });
    expect([next.phase, next.stage, next.kept.length, next.score]).toEqual([
      "playing",
      2,
      0,
      won.score,
    ]);
  });
});

describe("the bug monster", () => {
  it("sleeps until the stage's modules are kept", () => {
    const session = started(3);

    expect(isBossAwake(session)).toBe(false);
    expect(reduce(session, { type: "touch-boss" })).toBe(session);
    expect(isBossAwake(allModules(session))).toBe(true);
  });

  it("asks two challenges in one fight, and the portal opens once it is beaten", () => {
    const awake = allModules(started(3));
    const first = play(awake, { type: "touch-boss" }, { type: "check", isRight: true });
    expect(first.opened).toEqual({ kind: "boss", phase: 0 });

    // A hit, and its second phase follows at once.
    const second = reduce(first, { type: "close" });
    expect([second.phase, second.bossHits, second.verdict]).toEqual(["challenge", 1, null]);
    expect(second.opened).toEqual({ kind: "boss", phase: 1 });
    expect(isPortalOpen(second)).toBe(false);

    const beaten = play(second, { type: "check", isRight: true }, { type: "close" });
    expect([beaten.phase, beaten.bossHits]).toEqual(["playing", 2]);
    expect(isBossBeaten(beaten)).toBe(true);
    expect(isBossAwake(beaten)).toBe(false);
    expect(isPortalOpen(beaten)).toBe(true);
    expect(beaten.score - awake.score).toBe(2 * BOSS_POINTS.first);
    expect(reduce(beaten, { type: "enter-portal" }).phase).toBe("finished");
  });

  it("waits where it stands when the learner walks away, at the phase it reached", () => {
    const hit = play(
      allModules(started(3)),
      { type: "touch-boss" },
      { type: "check", isRight: true },
      { type: "close" },
      { type: "check", isRight: false },
      { type: "close" },
    );

    expect([hit.phase, hit.bossHits]).toEqual(["playing", 1]);
    expect(reduce(hit, { type: "touch-boss" }).opened).toEqual({ kind: "boss", phase: 1 });
  });
});

describe("a pause", () => {
  it("interrupts the stage or a challenge, and resumes where it was", () => {
    const opened = reduce(started(), { type: "touch-module", index: 0 });
    const paused = reduce(opened, { type: "pause" });

    expect(paused.phase).toBe("paused");
    const resumed = reduce(paused, { type: "resume" });
    expect([resumed.phase, resumed.opened]).toEqual([opened.phase, opened.opened]);
    expect(reduce(started(), { type: "resume" }).phase).toBe("playing");
  });

  it("is not taken in the lobby or after a win", () => {
    expect(reduce(lobby, { type: "pause" })).toBe(lobby);
    const won = reduce(allModules(started()), { type: "enter-portal" });
    expect(reduce(won, { type: "pause" })).toBe(won);
  });
});

it("quitting goes back to the lobby", () => {
  expect(reduce(solve(started(), 0), { type: "quit" })).toBe(lobby);
});

import { describe, expect, it } from "vitest";
import type { GameQuestion } from "@/lib/game/questions";
import { type Action, type Session, isPortalOpen, lobby, reduce } from "@/lib/game/session";

const question = (name: string): GameQuestion => ({
  id: name,
  lessonTitle: "Урок",
  prompt: name,
  options: ["да", "нет"],
  correct: 0,
  explanation: "Потому что.",
});
const pool = [question("a"), question("b")];

const play = (session: Session, ...actions: Action[]) => actions.reduce(reduce, session);
const started = (level = 1) => reduce(lobby, { type: "start", trackSlug: "web", level, pool });
// Collects fragments `from` to `to - 1` with right answers.
const keeping = (session: Session, from: number, to: number) => {
  let next = session;
  for (let fragment = from; fragment < to; fragment += 1) {
    next = play(
      next,
      { type: "touch-fragment", fragment },
      { type: "answer", option: 0 },
      { type: "continue" },
    );
  }

  return next;
};

describe("starting", () => {
  it("begins a level with nothing kept and no score", () => {
    const session = started();

    expect(session.phase).toBe("playing");
    expect([session.trackSlug, session.level, session.score, session.kept.length]).toEqual([
      "web",
      1,
      0,
      0,
    ]);
  });

  it("refuses a level that does not exist, and a run without questions", () => {
    expect(reduce(lobby, { type: "start", trackSlug: "web", level: 4, pool })).toBe(lobby);
    expect(reduce(lobby, { type: "start", trackSlug: "web", level: 0, pool })).toBe(lobby);
    expect(reduce(lobby, { type: "start", trackSlug: "web", level: 1, pool: [] })).toBe(lobby);
  });
});

describe("a fragment", () => {
  it("opens a question with the level's time", () => {
    const session = reduce(started(), { type: "touch-fragment", fragment: 0 });

    expect(session.phase).toBe("question");
    expect(session.question?.id).toBe("a");
    expect(session.secondsLeft).toBe(30);
  });

  it("is kept after a right answer, which gives 100 points and 2 per second left", () => {
    const answered = play(
      started(),
      { type: "touch-fragment", fragment: 0 },
      { type: "tick" },
      { type: "tick" },
      { type: "answer", option: 0 },
    );

    expect(answered.feedback).toEqual({ isRight: true, isTimeout: false, points: 156 });
    expect(answered.phase).toBe("question");

    const after = reduce(answered, { type: "continue" });

    expect([after.phase, after.score]).toEqual(["playing", 156]);
    expect(after.kept).toEqual([0]);
  });

  it("goes back after a wrong answer, which costs 25 points but never more than there are", () => {
    const wrong = [
      { type: "touch-fragment", fragment: 1 },
      { type: "answer", option: 1 },
      { type: "continue" },
    ] as const;
    const broke = play(started(), ...wrong);

    expect([broke.score, broke.kept.length, broke.phase]).toEqual([0, 0, "playing"]);

    const rich = play(keeping(started(), 0, 1), ...wrong);

    expect(rich.score).toBe(160 - 25);
    expect(rich.kept).toEqual([0]);
  });

  it("counts as wrong when the time runs out", () => {
    let session = reduce(started(3), { type: "touch-fragment", fragment: 0 });
    for (let second = 0; second < 20; second += 1) session = reduce(session, { type: "tick" });

    expect(session.feedback).toEqual({ isRight: false, isTimeout: true, points: 0 });
    expect(session.secondsLeft).toBe(0);
    // Neither the clock nor a late answer changes a question that is over.
    expect(reduce(session, { type: "tick" })).toBe(session);
    expect(reduce(session, { type: "answer", option: 0 })).toBe(session);
  });

  it("asks the next question each time, and starts over when they run out", () => {
    const asked: (string | undefined)[] = [];
    let session = started();
    for (let round = 0; round < 3; round += 1) {
      session = reduce(session, { type: "touch-fragment", fragment: 0 });
      asked.push(session.question?.id);
      session = play(session, { type: "answer", option: 1 }, { type: "continue" });
    }

    expect(asked).toEqual(["a", "b", "a"]);
  });

  it("cannot be collected twice, or when the level has no such fragment", () => {
    const session = keeping(started(), 0, 1);

    expect(reduce(session, { type: "touch-fragment", fragment: 0 })).toBe(session);
    expect(reduce(session, { type: "touch-fragment", fragment: 3 })).toBe(session);
    expect(reduce(session, { type: "touch-fragment", fragment: -1 })).toBe(session);
  });
});

describe("the portal", () => {
  it("stays shut until every fragment is kept", () => {
    const session = keeping(started(), 0, 2);

    expect(isPortalOpen(session)).toBe(false);
    expect(reduce(session, { type: "enter-portal" })).toBe(session);
  });

  it("wins the level, and the next one keeps the score", () => {
    const won = reduce(keeping(started(), 0, 3), { type: "enter-portal" });

    expect(won.phase).toBe("level-won");

    const next = reduce(won, { type: "next-level" });

    expect([next.phase, next.level, next.kept.length, next.score]).toEqual([
      "playing",
      2,
      0,
      won.score,
    ]);
  });

  it("finishes the game on the last level", () => {
    const done = reduce(keeping(started(3), 0, 5), { type: "enter-portal" });

    expect(done.phase).toBe("finished");
    expect(reduce(done, { type: "next-level" })).toBe(done);
  });
});

describe("a pause", () => {
  it("stops play and comes back to it", () => {
    const paused = reduce(started(), { type: "pause" });

    expect(paused.phase).toBe("paused");
    expect(reduce(paused, { type: "touch-fragment", fragment: 0 })).toBe(paused);
    expect(reduce(paused, { type: "resume" }).phase).toBe("playing");
  });

  it("stops a question's clock and comes back to the question", () => {
    const asked = reduce(started(), { type: "touch-fragment", fragment: 0 });
    const paused = reduce(asked, { type: "pause" });

    expect(reduce(paused, { type: "tick" })).toBe(paused);
    expect(reduce(paused, { type: "resume" })).toEqual({ ...asked, pausedFrom: "question" });
  });

  it("does nothing in the lobby or after a win", () => {
    expect(reduce(lobby, { type: "pause" })).toBe(lobby);
    const won = reduce(keeping(started(), 0, 3), { type: "enter-portal" });

    expect(reduce(won, { type: "pause" })).toBe(won);
  });
});

describe("quitting", () => {
  it("returns to the lobby from anywhere", () => {
    expect(reduce(keeping(started(), 0, 2), { type: "quit" })).toBe(lobby);
  });
});

// The rules of a Code Quest run, as a pure reducer. The scene reports what the character
// touched; this decides what happens. store/game-store.ts holds the state.

import { GAME_LEVELS } from "@/lib/game/ids";
import type { GameQuestion } from "@/lib/game/questions";

export type LevelRules = {
  fragments: number;
  // Seconds to answer one question.
  seconds: number;
};

// Level 1 first.
export const levelRules: readonly LevelRules[] = [
  { fragments: 3, seconds: 30 },
  { fragments: 4, seconds: 25 },
  { fragments: 5, seconds: 20 },
];

export const RIGHT_ANSWER_POINTS = 100;
export const POINTS_PER_SECOND_LEFT = 2;
export const WRONG_ANSWER_COST = 25;

export type Phase = "lobby" | "playing" | "question" | "paused" | "level-won" | "finished";

export type Feedback = {
  isRight: boolean;
  isTimeout: boolean;
  // Points gained or lost by this answer.
  points: number;
};

export type Session = {
  phase: Phase;
  // What a pause interrupted.
  pausedFrom: "playing" | "question";
  trackSlug: string;
  // From 1.
  level: number;
  score: number;
  // The fragments answered right, by their place in the level.
  kept: readonly number[];
  // The fragment whose question is open.
  asking: number | null;
  question: GameQuestion | null;
  secondsLeft: number;
  // Set once the open question is answered or runs out of time.
  feedback: Feedback | null;
  // Every question of the run, and how many have been asked. The list repeats when it runs out.
  pool: readonly GameQuestion[];
  asked: number;
};

export const lobby: Session = {
  phase: "lobby",
  pausedFrom: "playing",
  trackSlug: "",
  level: 1,
  score: 0,
  kept: [],
  asking: null,
  question: null,
  secondsLeft: 0,
  feedback: null,
  pool: [],
  asked: 0,
};

export type Action =
  // `pool` is already shuffled. `score` carries over from the level before.
  | { type: "start"; trackSlug: string; level: number; pool: readonly GameQuestion[] }
  | { type: "touch-fragment"; fragment: number }
  | { type: "answer"; option: number }
  | { type: "tick" }
  | { type: "continue" }
  | { type: "enter-portal" }
  | { type: "next-level" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "quit" };

export function rulesOf(level: number): LevelRules {
  return levelRules[Math.min(Math.max(Math.trunc(level), 1), levelRules.length) - 1];
}

export function isPortalOpen(session: Session): boolean {
  return session.kept.length >= rulesOf(session.level).fragments;
}

function judge(session: Session, isRight: boolean, isTimeout: boolean): Session {
  const points = isRight
    ? RIGHT_ANSWER_POINTS + POINTS_PER_SECOND_LEFT * session.secondsLeft
    : // Subtracted from zero, which is never the -0 that negating zero would give.
      0 - Math.min(WRONG_ANSWER_COST, session.score);

  return {
    ...session,
    score: session.score + points,
    feedback: { isRight, isTimeout, points },
  };
}

function startLevel(session: Session, level: number): Session {
  return {
    ...session,
    phase: "playing",
    level,
    kept: [],
    asking: null,
    question: null,
    secondsLeft: 0,
    feedback: null,
  };
}

export function reduce(session: Session, action: Action): Session {
  switch (action.type) {
    case "start": {
      const isLevel = Number.isInteger(action.level) && action.level >= 1;
      if (!isLevel || action.level > GAME_LEVELS || action.pool.length === 0) return session;

      return startLevel({ ...lobby, trackSlug: action.trackSlug, pool: action.pool }, action.level);
    }
    case "touch-fragment": {
      const { fragments, seconds } = rulesOf(session.level);
      const isFragment =
        Number.isInteger(action.fragment) && action.fragment >= 0 && action.fragment < fragments;
      if (session.phase !== "playing" || !isFragment || session.kept.includes(action.fragment)) {
        return session;
      }

      return {
        ...session,
        phase: "question",
        asking: action.fragment,
        question: session.pool.at(session.asked % session.pool.length) ?? null,
        asked: session.asked + 1,
        secondsLeft: seconds,
        feedback: null,
      };
    }
    case "answer": {
      if (session.phase !== "question" || session.feedback || !session.question) return session;

      return judge(session, action.option === session.question.correct, false);
    }
    case "tick": {
      if (session.phase !== "question" || session.feedback) return session;
      const secondsLeft = Math.max(session.secondsLeft - 1, 0);

      return secondsLeft === 0
        ? judge({ ...session, secondsLeft }, false, true)
        : { ...session, secondsLeft };
    }
    case "continue": {
      if (session.phase !== "question" || !session.feedback || session.asking === null) {
        return session;
      }

      return {
        ...session,
        phase: "playing",
        kept: session.feedback.isRight ? [...session.kept, session.asking] : session.kept,
        asking: null,
        question: null,
        feedback: null,
      };
    }
    case "enter-portal": {
      if (session.phase !== "playing" || !isPortalOpen(session)) return session;

      return { ...session, phase: session.level >= GAME_LEVELS ? "finished" : "level-won" };
    }
    case "next-level":
      return session.phase === "level-won" ? startLevel(session, session.level + 1) : session;
    case "pause":
      return session.phase === "playing" || session.phase === "question"
        ? { ...session, phase: "paused", pausedFrom: session.phase }
        : session;
    case "resume":
      return session.phase === "paused" ? { ...session, phase: session.pausedFrom } : session;
    case "quit":
      return lobby;
  }
}

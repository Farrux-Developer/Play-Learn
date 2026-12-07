// The rules of a Code Islands run, as a pure reducer. The scene reports what the robot touched,
// the challenge dialog reports whether an attempt was right; this decides what happens.
// store/game-store.ts holds the state.

import { GAME_LEVELS } from "@/lib/game/ids";

export type StageRules = {
  modules: number;
  // How many challenges the bug monster asks: one hit each. Zero where it does not live.
  bossPhases: number;
};

// Stage 1 first.
export const stageRules: readonly StageRules[] = [
  { modules: 2, bossPhases: 0 },
  { modules: 2, bossPhases: 0 },
  { modules: 1, bossPhases: 2 },
];

// Points for a challenge solved at the first attempt, and at a later one.
export const MODULE_POINTS = { first: 100, later: 50 } as const;
export const BOSS_POINTS = { first: 150, later: 75 } as const;

type Phase = "lobby" | "playing" | "challenge" | "paused" | "level-won" | "finished";

// The challenge on screen: a module by its place in the stage, or a phase of the boss.
export type Opened = { kind: "module"; index: number } | { kind: "boss"; phase: number };

export type Session = {
  phase: Phase;
  // What a pause interrupted.
  pausedFrom: "playing" | "challenge";
  // The island is its track's slug.
  island: string;
  // From 1.
  stage: number;
  score: number;
  // The modules solved, by their place in the stage.
  kept: readonly number[];
  bossHits: number;
  opened: Opened | null;
  // Attempts at the open challenge, and the verdict of the last one, until it is tried again.
  attempts: number;
  verdict: "right" | "wrong" | null;
  // Counts the verdicts, so the scene can tell a new one (and show the robot's joy or error) from
  // the same one seen again.
  verdicts: number;
};

export const lobby: Session = {
  phase: "lobby",
  pausedFrom: "playing",
  island: "",
  stage: 1,
  score: 0,
  kept: [],
  bossHits: 0,
  opened: null,
  attempts: 0,
  verdict: null,
  verdicts: 0,
};

export type Action =
  | { type: "start"; island: string; stage: number }
  | { type: "touch-module"; index: number }
  | { type: "touch-boss" }
  // The dialog judged an attempt at the open challenge.
  | { type: "check"; isRight: boolean }
  | { type: "retry" }
  // Leaves the challenge: after a right attempt it counts, after a wrong one the module stays.
  | { type: "close" }
  | { type: "enter-portal" }
  | { type: "next-stage" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "quit" };

export function rulesOf(stage: number): StageRules {
  return stageRules[Math.min(Math.max(Math.trunc(stage), 1), stageRules.length) - 1];
}

export function hasAllModules(session: Session): boolean {
  return session.kept.length >= rulesOf(session.stage).modules;
}

// The boss wakes once every module of its stage is kept.
export function isBossAwake(session: Session): boolean {
  const { bossPhases } = rulesOf(session.stage);

  return bossPhases > 0 && hasAllModules(session) && session.bossHits < bossPhases;
}

export function isBossBeaten(session: Session): boolean {
  const { bossPhases } = rulesOf(session.stage);

  return bossPhases > 0 && session.bossHits >= bossPhases;
}

export function isPortalOpen(session: Session): boolean {
  return hasAllModules(session) && session.bossHits >= rulesOf(session.stage).bossPhases;
}

function open(session: Session, opened: Opened): Session {
  return { ...session, phase: "challenge", opened, attempts: 0, verdict: null };
}

function startStage(session: Session, stage: number): Session {
  return {
    ...session,
    phase: "playing",
    stage,
    kept: [],
    bossHits: 0,
    opened: null,
    verdict: null,
  };
}

// Counts a solved challenge and goes on: back to the stage, or to the boss's next phase.
function settle(session: Session): Session {
  const { opened } = session;
  if (opened?.kind === "module") {
    return {
      ...session,
      phase: "playing",
      kept: [...session.kept, opened.index],
      opened: null,
      verdict: null,
    };
  }
  const bossHits = session.bossHits + 1;
  const next = { ...session, bossHits };

  return bossHits < rulesOf(session.stage).bossPhases
    ? open(next, { kind: "boss", phase: bossHits })
    : { ...next, phase: "playing", opened: null, verdict: null };
}

export function reduce(session: Session, action: Action): Session {
  switch (action.type) {
    case "start": {
      const isStage = Number.isInteger(action.stage) && action.stage >= 1;
      if (!isStage || action.stage > GAME_LEVELS || action.island === "") return session;

      return startStage({ ...lobby, island: action.island }, action.stage);
    }
    case "touch-module": {
      const { modules } = rulesOf(session.stage);
      const isModule =
        Number.isInteger(action.index) && action.index >= 0 && action.index < modules;
      if (session.phase !== "playing" || !isModule || session.kept.includes(action.index)) {
        return session;
      }

      return open(session, { kind: "module", index: action.index });
    }
    case "touch-boss":
      return session.phase === "playing" && isBossAwake(session)
        ? open(session, { kind: "boss", phase: session.bossHits })
        : session;
    case "check": {
      if (session.phase !== "challenge" || session.verdict !== null || !session.opened) {
        return session;
      }
      const points = session.opened.kind === "boss" ? BOSS_POINTS : MODULE_POINTS;
      const gained = action.isRight ? (session.attempts === 0 ? points.first : points.later) : 0;

      return {
        ...session,
        score: session.score + gained,
        attempts: session.attempts + 1,
        verdict: action.isRight ? "right" : "wrong",
        verdicts: session.verdicts + 1,
      };
    }
    case "retry":
      return session.phase === "challenge" && session.verdict === "wrong"
        ? { ...session, verdict: null }
        : session;
    case "close": {
      if (session.phase !== "challenge") return session;
      if (session.verdict === "right") return settle(session);

      return { ...session, phase: "playing", opened: null, verdict: null };
    }
    case "enter-portal": {
      if (session.phase !== "playing" || !isPortalOpen(session)) return session;

      return { ...session, phase: session.stage >= GAME_LEVELS ? "finished" : "level-won" };
    }
    case "next-stage":
      return session.phase === "level-won" ? startStage(session, session.stage + 1) : session;
    case "pause":
      return session.phase === "playing" || session.phase === "challenge"
        ? { ...session, phase: "paused", pausedFrom: session.phase }
        : session;
    case "resume":
      return session.phase === "paused" ? { ...session, phase: session.pausedFrom } : session;
    case "quit":
      return lobby;
  }
}

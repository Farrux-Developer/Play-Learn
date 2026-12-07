// The islands of the Code Islands game: Island → Stage → Challenge. An island is a track played as
// an adventure, and its challenges repeat what the track's lessons teach. Data lives in
// content/<language>/islands/, once per language, with the same ids, kinds and answers.
// tests/content/islands.test.ts checks the rules that types cannot express.

type ChallengeBase = {
  // `island-<track>-<stage>-<n>`, or `island-<track>-boss-<n>`, each from 1.
  id: string;
  // A few words: what the module is about.
  title: string;
  // What to do, in a sentence or two.
  prompt: string;
  // Why the answer is right: shown after every attempt.
  explanation: string;
};

// Lines of code, shuffled, to put back in order. Indentation is part of a line.
export type OrderChallenge = ChallengeBase & {
  kind: "order";
  // In the right order.
  lines: readonly string[];
};

// A diagram of slots joined by arrows, each with a caption, and parts to place in them.
export type SchemeChallenge = ChallengeBase & {
  kind: "scheme";
  // In the order of the arrows: what the slot stands for, and the part that belongs in it.
  slots: readonly { label: string; part: string }[];
  // Parts that belong in no slot.
  extras: readonly string[];
};

// Code with one wrong line: find it, then pick its fix.
export type DebugChallenge = ChallengeBase & {
  kind: "debug";
  code: readonly string[];
  // The index of the wrong line.
  bug: number;
  fixes: readonly string[];
  // The index of the right fix.
  fix: number;
};

export type Challenge = OrderChallenge | SchemeChallenge | DebugChallenge;

export type Island = {
  // The track's slug: `web`, `ai`, `backend`, `game-dev`.
  track: string;
  name: string;
  // The bug monster at the end of stage 3, and its two challenges, one per hit.
  boss: { name: string; phases: readonly [Challenge, Challenge] };
  // The modules of stages 1, 2 and 3: two, two and one (lib/game/session.ts).
  stages: readonly [readonly Challenge[], readonly Challenge[], readonly Challenge[]];
};

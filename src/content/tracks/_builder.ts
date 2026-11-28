import type { DifficultyTier, LessonDefinition } from '../types';

export interface PrimmBlueprint {
  id: string;
  track: string;
  order: number;
  title: string;
  difficulty: DifficultyTier;
  minutes: number;
  objectives: string[];
  terms: string[];
  unlocks: string[];
  hookTitle: string;
  hookPrompt: string;
  hookNote: string;
  predictCode: string;
  predictQuestion: string;
  predictOptions: [string, string, string];
  predictWhyWrong: [string, string];
  predictCorrectIdx: 0 | 1 | 2;
  predictReveal: string;
  interactTitle: string;
  interactInstr: string;
  interactMode: 'stepper' | 'game-preview';
  interactCode?: string;
  interactGameId?: string;
  interactGameLevelId?: string;
  explainTitle: string;
  explainBody: string;
  explainTakeaway: string;
  checkQuestion: string;
  checkOptions: [string, string, string];
  checkWhyWrong: [string, string];
  checkCorrectIdx: 0 | 1 | 2;
  easyPrompt: string;
  easyOptions: [string, string];
  easyCorrectIdx: 0 | 1;
}

export function buildPrimmLesson(b: PrimmBlueprint): LessonDefinition {
  const predWrongQueue = [...b.predictWhyWrong];
  const predOpts = b.predictOptions.map((label, idx) =>
    idx === b.predictCorrectIdx
      ? { label }
      : { label, whyWrong: predWrongQueue.shift() ?? 'Boshqa variantni sinab koʻring.' }
  );

  const chkWrongQueue = [...b.checkWhyWrong];
  const chkOpts = b.checkOptions.map((label, idx) =>
    idx === b.checkCorrectIdx
      ? { label }
      : { label, whyWrong: chkWrongQueue.shift() ?? 'Matndagi qoidani yana bir oʻqing.' }
  );

  return {
    id: b.id,
    track: b.track,
    order: b.order,
    title: b.title,
    difficulty: b.difficulty,
    objectives: b.objectives,
    minutes: b.minutes,
    terms: b.terms,
    unlocks: b.unlocks,
    steps: [
      { kind: 'hook', title: b.hookTitle, prompt: b.hookPrompt, exampleNote: b.hookNote },
      {
        kind: 'predict',
        title: 'Avval taxmin qil',
        code: b.predictCode,
        question: b.predictQuestion,
        options: predOpts,
        correctIndex: b.predictCorrectIdx,
        revealNote: b.predictReveal,
      },
      {
        kind: 'interact',
        title: b.interactTitle,
        instruction: b.interactInstr,
        mode: b.interactMode,
        initialCode: b.interactCode,
        gameId: b.interactGameId,
        gameLevelId: b.interactGameLevelId,
      },
      {
        kind: 'explain',
        title: b.explainTitle,
        body: b.explainBody,
        takeaway: b.explainTakeaway,
      },
      {
        kind: 'check',
        title: 'Mustahkamla',
        question: b.checkQuestion,
        options: chkOpts,
        correctIndex: b.checkCorrectIdx,
        easyRetryPrompt: b.easyPrompt,
        easyRetryOptions: b.easyOptions.map((label) => ({ label })),
        easyRetryCorrectIndex: b.easyCorrectIdx,
      },
    ],
  };
}

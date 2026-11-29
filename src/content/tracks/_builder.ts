import type {
  CodeCheckSpec,
  CodeExecutionMode,
  DifficultyTier,
  LessonDefinition,
  QuizOption,
  SelfCheckQuestion,
} from '../types';
import type { SqlRow } from '@/engine/sqlEngine';

export interface EightStepBlueprint {
  id: string;
  track: string;
  order: number;
  title: string;
  difficulty: DifficultyTier;
  skillId: string;
  minutes: number;
  objectives: string[];
  terms: string[];
  unlocks: string[];

  // 1. Maqsad
  goal: string;
  goalWhy: string;

  // 2. Hikoya / Hayotiy misol
  storyTitle: string;
  storyText: string;
  realWorldExample: string;

  // 3. Namuna
  exampleTitle: string;
  exampleExplanation: string;
  exampleMode: CodeExecutionMode;
  exampleCode: string;
  exampleTakeaway: string;

  // 4. Taxmin qil
  predictCode?: string;
  predictQuestion: string;
  predictOptions: [string, string, string];
  predictWhyWrong: [string, string];
  predictCorrectIdx: 0 | 1 | 2;
  predictReveal: string;

  // 5. Tartibla (Parsons + optional faded blank)
  orderPrompt: string;
  orderBlocks: string[];
  fadedLine?: {
    template: string;
    blankLabel: string;
    answer: string;
    accepted?: string[];
  };
  orderHints: [string, string, string];

  // 6. Yoz
  writeMode: CodeExecutionMode;
  writePrompt: string;
  writeStarter: string;
  writeSolution: string;
  writeFailFixture: string;
  writeSqlTables?: Record<string, SqlRow[]>;
  writeChecks: CodeCheckSpec;
  writeHints: [string, string, string];
  writeWhy: string;

  // 7. Xatoni top
  debugMode: CodeExecutionMode;
  debugPrompt: string;
  debugBroken: string;
  debugSolution: string;
  debugFailFixture: string;
  debugSqlTables?: Record<string, SqlRow[]>;
  debugChecks: CodeCheckSpec;
  debugHints: [string, string, string];
  debugWhy: string;

  // 8. Xulosa (3 self-check + transfer prompt)
  checkQuestions: [
    {
      question: string;
      options: [string, string, string];
      whyWrong: [string, string];
      correctIdx: 0 | 1 | 2;
    },
    {
      question: string;
      options: [string, string, string];
      whyWrong: [string, string];
      correctIdx: 0 | 1 | 2;
    },
    {
      question: string;
      options: [string, string, string];
      whyWrong: [string, string];
      correctIdx: 0 | 1 | 2;
    },
  ];
  transferPrompt: string;
  summaryNote: string;
}

function makeOptions(
  opts: [string, string, string],
  whyWrong: [string, string],
  correctIdx: 0 | 1 | 2
): QuizOption[] {
  const queue = [...whyWrong];
  return opts.map((label, idx) =>
    idx === correctIdx
      ? { label }
      : { label, whyWrong: queue.shift() ?? 'Qoidani yana bir bor tekshirib koʻring.' }
  );
}

export function buildEightStepLesson(b: EightStepBlueprint): LessonDefinition {
  const questions: [SelfCheckQuestion, SelfCheckQuestion, SelfCheckQuestion] = [
    {
      question: b.checkQuestions[0].question,
      options: makeOptions(
        b.checkQuestions[0].options,
        b.checkQuestions[0].whyWrong,
        b.checkQuestions[0].correctIdx
      ),
      correctIndex: b.checkQuestions[0].correctIdx,
    },
    {
      question: b.checkQuestions[1].question,
      options: makeOptions(
        b.checkQuestions[1].options,
        b.checkQuestions[1].whyWrong,
        b.checkQuestions[1].correctIdx
      ),
      correctIndex: b.checkQuestions[1].correctIdx,
    },
    {
      question: b.checkQuestions[2].question,
      options: makeOptions(
        b.checkQuestions[2].options,
        b.checkQuestions[2].whyWrong,
        b.checkQuestions[2].correctIdx
      ),
      correctIndex: b.checkQuestions[2].correctIdx,
    },
  ];

  return {
    id: b.id,
    track: b.track,
    order: b.order,
    title: b.title,
    difficulty: b.difficulty,
    skillId: b.skillId,
    objectives: b.objectives,
    minutes: b.minutes,
    terms: b.terms,
    unlocks: b.unlocks,
    steps: [
      {
        kind: 'maqsad',
        title: 'Maqsad: nimani oʻrganamiz?',
        goal: b.goal,
        whyNote: b.goalWhy,
      },
      {
        kind: 'hikoya',
        title: b.storyTitle,
        narrative: b.storyText,
        realWorldExample: b.realWorldExample,
      },
      {
        kind: 'namuna',
        title: b.exampleTitle,
        explanation: b.exampleExplanation,
        mode: b.exampleMode,
        code: b.exampleCode,
        takeaway: b.exampleTakeaway,
      },
      {
        kind: 'taxmin',
        title: 'Taxmin qil: natija nima boʻladi?',
        code: b.predictCode,
        question: b.predictQuestion,
        options: makeOptions(b.predictOptions, b.predictWhyWrong, b.predictCorrectIdx),
        correctIndex: b.predictCorrectIdx,
        revealNote: b.predictReveal,
      },
      {
        kind: 'tartibla',
        title: 'Tartibla: qadamlarni terib chiq',
        prompt: b.orderPrompt,
        blocks: b.orderBlocks,
        fadedLine: b.fadedLine,
        hints: b.orderHints,
      },
      {
        kind: 'yoz',
        title: 'Yoz: mustaqil yechim',
        mode: b.writeMode,
        prompt: b.writePrompt,
        starterCode: b.writeStarter,
        referenceSolution: b.writeSolution,
        failingFixture: b.writeFailFixture,
        sqlTables: b.writeSqlTables,
        checks: b.writeChecks,
        hints: b.writeHints,
        whyNote: b.writeWhy,
      },
      {
        kind: 'xato',
        title: 'Xatoni top va tuzat',
        mode: b.debugMode,
        prompt: b.debugPrompt,
        brokenCode: b.debugBroken,
        referenceSolution: b.debugSolution,
        failingFixture: b.debugFailFixture,
        sqlTables: b.debugSqlTables,
        checks: b.debugChecks,
        hints: b.debugHints,
        whyNote: b.debugWhy,
      },
      {
        kind: 'xulosa',
        title: 'Xulosa va oʻzini tekshirish',
        questions,
        transferPrompt: b.transferPrompt,
        summaryNote: b.summaryNote,
      },
    ],
  };
}

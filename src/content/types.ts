export type DifficultyTier = 'oson' | 'orta' | 'qiyin';

export type StationStatus = 'done' | 'map';

export type CodeExecutionMode = 'python' | 'algo' | 'sql' | 'html' | 'terminal';

export interface GlossaryEntry {
  id: string;
  term: string;
  uzTranslation: string;
  definition: string; // <= 25 words
  example: string;
}

export interface QuizOption {
  label: string;
  misconceptionType?: string;
  whyWrong?: string;
}

export interface CodeCheckSpec {
  inputs?: string[];
  initialVars?: Record<string, number | string | boolean>;
  expectedOutputLines?: string[];
  expectedOutputContains?: string[];
  requiredVars?: Record<string, string>;
  requiredFinalVars?: Record<string, number | string | boolean>;
  minActions?: Array<{ name: string; minCount: number }>;
  maxActions?: Array<{ name: string; maxCount: number }>;
  assertCode?: string;
  expectedColumns?: string[];
  expectedRowCount?: number;
  expectedFirstRowMatch?: Record<string, string | number | null>;
  mustContainRows?: Array<Record<string, string | number | null>>;
  requiredTags?: string[];
  requiredSubstrings?: string[];
  forbiddenSubstrings?: string[];
  expectedCommands?: string[];
}

export interface SelfCheckQuestion {
  question: string;
  options: QuizOption[];
  correctIndex: number;
}

export type LessonStep =
  | {
      kind: 'maqsad';
      title: string;
      goal: string;
      whyNote: string;
    }
  | {
      kind: 'hikoya';
      title: string;
      narrative: string;
      realWorldExample: string;
    }
  | {
      kind: 'namuna';
      title: string;
      explanation: string;
      mode: CodeExecutionMode;
      code: string;
      takeaway: string;
    }
  | {
      kind: 'taxmin';
      title: string;
      code?: string;
      question: string;
      options: QuizOption[];
      correctIndex: number;
      revealNote: string;
    }
  | {
      kind: 'tartibla';
      title: string;
      prompt: string;
      blocks: string[];
      fadedLine?: {
        template: string;
        blankLabel: string;
        answer: string;
        accepted?: string[];
      };
      hints: [string, string, string];
    }
  | {
      kind: 'yoz';
      title: string;
      mode: CodeExecutionMode;
      prompt: string;
      starterCode: string;
      referenceSolution: string;
      failingFixture: string;
      sqlTables?: Record<string, Array<Record<string, string | number | null>>>;
      checks: CodeCheckSpec;
      hints: [string, string, string];
      whyNote: string;
    }
  | {
      kind: 'xato';
      title: string;
      mode: CodeExecutionMode;
      prompt: string;
      brokenCode: string;
      referenceSolution: string;
      failingFixture: string;
      sqlTables?: Record<string, Array<Record<string, string | number | null>>>;
      checks: CodeCheckSpec;
      hints: [string, string, string];
      whyNote: string;
    }
  | {
      kind: 'xulosa';
      title: string;
      questions: [SelfCheckQuestion, SelfCheckQuestion, SelfCheckQuestion];
      transferPrompt: string;
      summaryNote: string;
    };

export interface LessonDefinition {
  id: string;
  track: string;
  order: number;
  title: string;
  difficulty: DifficultyTier;
  skillId: string;
  objectives: string[];
  minutes: number;
  terms: string[];
  unlocks: string[];
  steps: LessonStep[];
}

export interface LessonSummary {
  id: string;
  track: string;
  order: number;
  title: string;
  difficulty: DifficultyTier;
  skillId: string;
  objectives: string[];
  minutes: number;
  terms: string[];
  stepCount: number;
  previewCode?: string;
}

export interface TrackDefinition {
  id: string;
  order: number;
  city: string;
  title: string;
  subtitle: string;
  status: StationStatus;
  outcomes: string[];
  gameIds: string[];
  checkpointTitle: string;
  projectTitle: string;
  lessonIds: string[];
  plannedLessonTitles?: string[];
}

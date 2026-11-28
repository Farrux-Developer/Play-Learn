export type DifficultyTier = 'oson' | 'orta' | 'qiyin';

export type StationStatus = 'done' | 'partial' | 'planned';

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

export type LessonStep =
  | {
      kind: 'hook';
      title: string;
      prompt: string;
      exampleNote: string;
    }
  | {
      kind: 'predict';
      title: string;
      code: string;
      question: string;
      options: QuizOption[];
      correctIndex: number;
      revealNote: string;
    }
  | {
      kind: 'interact';
      title: string;
      instruction: string;
      mode: 'stepper' | 'game-preview';
      initialCode?: string;
      expectedOutput?: string[];
      gameId?: string;
      gameLevelId?: string;
    }
  | {
      kind: 'explain';
      title: string;
      body: string; // <= 60 words
      takeaway: string;
    }
  | {
      kind: 'check';
      title: string;
      question: string;
      code?: string;
      options: QuizOption[];
      correctIndex: number;
      easyRetryPrompt?: string;
      easyRetryOptions?: QuizOption[];
      easyRetryCorrectIndex?: number;
    };

export interface LessonDefinition {
  id: string;
  track: string;
  order: number;
  title: string;
  difficulty: DifficultyTier;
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
  gameIds: string[];
  bossTitle: string;
  projectTitle: string;
  lessonIds: string[];
}

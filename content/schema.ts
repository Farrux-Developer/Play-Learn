// The shape of all course material: Track → Module → Lesson → Task.
// Data lives next to this file in content/tracks/. A lesson is two files: `<slug>.ts` with its
// tasks and quiz, and `<slug>.mdx` with its theory.
// tests/content/ checks the rules that types cannot express.

export const difficulties = ["beginner", "intermediate", "advanced", "pro"] as const;

export type Difficulty = (typeof difficulties)[number];

export type Track = {
  id: string;
  // The URL segment: /tracks/<slug>, and the folder under content/tracks/.
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  modules: Module[];
};

export type Module = {
  id: string;
  // The folder under content/tracks/<track>/.
  slug: string;
  title: string;
  description: string;
  lessons: Lesson[];
};

export type Lesson = {
  // Progress is keyed by this id, so it is unique across the whole course.
  id: string;
  // The URL segment, unique within the track, and the base name of the lesson's two files.
  slug: string;
  title: string;
  summary: string;
  // How long a first reading and the tasks take, roughly.
  minutes: number;
  // At least three.
  tasks: Task[];
  // Exactly five questions.
  quiz: QuizQuestion[];
};

export type Task = CodeTask | SqlTask | WebTask | ChoiceTask | InputTask | NumberTask | OrderTask;

type TaskBase = {
  // Unique across the whole course: progress is keyed by it.
  id: string;
  title: string;
  // Plain text. `backticks` mark code, and a ``` fence marks a code block.
  prompt: string;
  hints?: string[];
};

// A snippet that runs after the learner's code, in the same scope. It may `await`, and it fails
// by throwing, usually through `expect(...)`. See lib/sandbox/run-code.ts for what it can use.
export type TestCase = {
  // What the learner reads next to the result.
  name: string;
  code: string;
};

export type CodeTask = TaskBase & {
  type: "code";
  language: "javascript" | "typescript" | "jsx" | "tsx";
  starter: string;
  solution: string;
  tests: TestCase[];
  // For tasks that work with a page: the HTML that `document.body` starts with.
  html?: string;
};

export type SqlTask = TaskBase & {
  type: "sql";
  // Creates and fills the tables. It runs before the learner's statements.
  setup: string;
  starter: string;
  solution: string;
  // A query that reads the database afterwards, for statements that change data. Without it,
  // the result of the last query is compared.
  check?: string;
  // Whether the order of the rows matters.
  ordered?: boolean;
};

export type WebCheck =
  // Elements matching the selector exist: exactly `count`, or at least `min` (default 1).
  | { type: "element"; label: string; selector: string; count?: number; min?: number }
  // Some matching element contains the text. Case and extra spaces are ignored.
  | { type: "text"; label: string; selector: string; includes: string }
  // Every matching element has the attribute, with this value, or with any non-empty one.
  | { type: "attribute"; label: string; selector: string; name: string; value?: string }
  // Every matching element has this computed style, at the given viewport width.
  | {
      type: "style";
      label: string;
      selector: string;
      property: string;
      value: string;
      width?: number;
    }
  // Every matching grid container shows this many columns, at the given viewport width.
  | { type: "columns"; label: string; selector: string; count: number; width?: number }
  // The learner's HTML starts with <!DOCTYPE html>.
  | { type: "doctype"; label: string };

export type WebSource = {
  html: string;
  css: string;
};

export type WebTask = TaskBase & {
  type: "web";
  starter: WebSource;
  solution: WebSource;
  checks: WebCheck[];
};

type AnswerTaskBase = TaskBase & {
  // Shown once the answer is right.
  explanation: string;
};

export type ChoiceTask = AnswerTaskBase & {
  type: "choice";
  options: string[];
  // Indexes into `options`. More than one means "choose all that apply".
  correct: number[];
};

export type InputTask = AnswerTaskBase & {
  type: "input";
  // Every accepted spelling. Case, extra spaces, and ё/е are ignored.
  accept: string[];
};

export type NumberTask = AnswerTaskBase & {
  type: "number";
  answer: number;
  // How far from `answer` still counts. Defaults to an exact match.
  tolerance?: number;
};

export type OrderTask = AnswerTaskBase & {
  type: "order";
  // In the correct order. The page shuffles them.
  items: string[];
};

export type QuizQuestion = {
  prompt: string;
  options: string[];
  // Index into `options`.
  correct: number;
  explanation: string;
};

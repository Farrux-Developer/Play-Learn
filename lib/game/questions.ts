// The questions the Code Quest game asks: the quiz questions of the lessons a learner has passed.
// Pure: the track and the progress come in as arguments.

import type { Lesson, QuizQuestion, Track } from "@/content/schema";
import type { Completions } from "@/lib/progress/data";

export type GameQuestion = QuizQuestion & {
  // Unique within a track: the lesson's id and the question's place in its quiz.
  id: string;
  lessonTitle: string;
};

export type QuestionPool = {
  questions: GameQuestion[];
  // True when nothing is passed yet and the first lesson's questions stand in.
  isWarmUp: boolean;
};

function lessonQuestions(lesson: Lesson): GameQuestion[] {
  return lesson.quiz.map((question, index) => ({
    ...question,
    id: `${lesson.id}:${index}`,
    lessonTitle: lesson.title,
  }));
}

export function questionPool(track: Track, passedQuizzes: Completions): QuestionPool {
  const lessons = track.modules.flatMap((module) => module.lessons);
  const passed = lessons.filter((lesson) => Object.hasOwn(passedQuizzes, lesson.id));
  const isWarmUp = passed.length === 0;

  return {
    questions: (isWarmUp ? lessons.slice(0, 1) : passed).flatMap(lessonQuestions),
    isWarmUp,
  };
}

// A copy in random order (Fisher–Yates). `random` returns numbers from 0 to just below 1.
export function shuffled<Item>(items: readonly Item[], random: () => number): Item[] {
  const copy = [...items];
  for (let last = copy.length - 1; last > 0; last -= 1) {
    const pick = Math.floor(random() * (last + 1));
    const moved = copy[last];
    copy[last] = copy[pick];
    copy[pick] = moved;
  }

  return copy;
}

// What the lobby needs to know about a track, without its tasks and questions.
export type TrackOutline = {
  id: string;
  slug: string;
  title: string;
  lessons: readonly { id: string; slug: string; title: string }[];
};

export function trackOutline(track: Track): TrackOutline {
  return {
    id: track.id,
    slug: track.slug,
    title: track.title,
    lessons: track.modules
      .flatMap((module) => module.lessons)
      .map(({ id, slug, title }) => ({ id, slug, title })),
  };
}

// How many of a track's lessons have a passed quiz.
export function passedLessons(outline: TrackOutline, passedQuizzes: Completions): number {
  return outline.lessons.filter((lesson) => Object.hasOwn(passedQuizzes, lesson.id)).length;
}

// The track of the learner's most recently passed quiz, or the first track.
export function currentTrack(
  outlines: readonly TrackOutline[],
  passedQuizzes: Completions,
): string | undefined {
  let latest: { slug: string; time: number } | undefined;
  for (const outline of outlines) {
    for (const lesson of outline.lessons) {
      if (!Object.hasOwn(passedQuizzes, lesson.id)) continue;
      const time = Date.parse(passedQuizzes[lesson.id]);
      if (!Number.isNaN(time) && (latest === undefined || time > latest.time)) {
        latest = { slug: outline.slug, time };
      }
    }
  }

  return latest?.slug ?? outlines[0]?.slug;
}

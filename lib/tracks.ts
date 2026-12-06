// Lookups over the course material. Pure: the data comes in as arguments, and content/index.ts
// holds the real tracks.

import type { Lesson, Module, Task, Track } from "@/content/schema";
import { GAME_LEVELS } from "@/lib/game/ids";
import type { LessonRef } from "@/lib/progress/rules";
import { GAME_LEVEL_XP, LESSON_XP, PERFECT_QUIZ_BONUS, TASK_XP } from "@/lib/progress/xp";

export function findTrack(tracks: readonly Track[], slug: string): Track | undefined {
  return tracks.find((track) => track.slug === slug);
}

export function trackLessons(track: Track): Lesson[] {
  return track.modules.flatMap((module) => module.lessons);
}

export type FoundLesson = {
  module: Module;
  lesson: Lesson;
  // The lesson's place in the track, counted from 1.
  number: number;
  previous?: Lesson;
  next?: Lesson;
};

export function findLesson(track: Track, lessonSlug: string): FoundLesson | undefined {
  const lessons = trackLessons(track);
  const index = lessons.findIndex((lesson) => lesson.slug === lessonSlug);
  const lesson = lessons.at(index);
  const owner = track.modules.find((candidate) =>
    candidate.lessons.some((item) => item.slug === lessonSlug),
  );
  if (index === -1 || !lesson || !owner) return undefined;

  return {
    module: owner,
    lesson,
    number: index + 1,
    previous: index > 0 ? lessons[index - 1] : undefined,
    next: lessons.at(index + 1),
  };
}

// The addresses of a track's page and of a lesson's page. A slug is all they take, so the game's
// outlines of the tracks can ask as well.
export function trackPath(track: Pick<Track, "slug">): string {
  return `/tracks/${track.slug}`;
}

export function lessonPath(track: Pick<Track, "slug">, lesson: Pick<Lesson, "slug">): string {
  return `${trackPath(track)}/${lesson.slug}`;
}

// The id of a task's heading on its lesson's page, which an address can lead to.
export function taskAnchor(task: Pick<Task, "id">): string {
  return `${task.id}-title`;
}

// One task of a track, as a step on the way through it: the address leads to the task itself.
export type TrackStep = { taskId: string; title: string; lessonTitle: string; href: string };

// Every task of a track in order.
export function trackSteps(track: Track): TrackStep[] {
  return trackLessons(track).flatMap((lesson) =>
    lesson.tasks.map((task) => ({
      taskId: task.id,
      title: task.title,
      lessonTitle: lesson.title,
      href: `${lessonPath(track, lesson)}#${taskAnchor(task)}`,
    })),
  );
}

// Where a newcomer earns the first XP of a track: its first task.
export function firstTaskPath(track: Track): string {
  return trackSteps(track)[0]?.href ?? trackPath(track);
}

// Every page of the site, in the catalog's order: the home page, the catalog, the game, then each
// track followed by its lessons. The sitemap lists them, and the Lighthouse gate in CI measures them.
export function sitePaths(tracks: readonly Track[]): string[] {
  return [
    "/",
    "/tracks",
    "/game",
    ...tracks.flatMap((track) => [
      trackPath(track),
      ...trackLessons(track).map((lesson) => lessonPath(track, lesson)),
    ]),
  ];
}

export function lessonRef(lesson: Lesson): LessonRef {
  return { id: lesson.id, taskIds: lesson.tasks.map((task) => task.id) };
}

export type TrackSummary = {
  modules: number;
  lessons: number;
  tasks: number;
  minutes: number;
};

export function trackSummary(track: Track): TrackSummary {
  const lessons = trackLessons(track);

  return {
    modules: track.modules.length,
    lessons: lessons.length,
    tasks: lessons.reduce((sum, lesson) => sum + lesson.tasks.length, 0),
    minutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
  };
}

// All the XP that can be earned: every lesson, task and flawless quiz, and every level of the
// game in every track.
export function courseXp(tracks: readonly Track[]): number {
  return tracks
    .flatMap(trackLessons)
    .reduce(
      (sum, lesson) => sum + LESSON_XP + PERFECT_QUIZ_BONUS + lesson.tasks.length * TASK_XP,
      tracks.length * GAME_LEVELS * GAME_LEVEL_XP,
    );
}

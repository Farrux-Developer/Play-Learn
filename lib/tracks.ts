// Lookups over the course material. Pure: the data comes in as arguments, and content/index.ts
// holds the real tracks.

import type { Lesson, Module, Track } from "@/content/schema";
import type { World } from "@/content/world-schema";
import { GAME_LEVELS } from "@/lib/game/ids";
import { gameIslands, gamePath } from "@/lib/games/islands";
import type { LessonRef } from "@/lib/progress/rules";
import {
  GAME_LEVEL_XP,
  LESSON_XP,
  PERFECT_QUIZ_BONUS,
  TASK_XP,
  WORLD_LEVEL_XP,
} from "@/lib/progress/xp";
import { worldPaths } from "@/lib/worlds";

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

// A lesson by its id, which is unique across the course, with the track that holds it.
export function findLessonById(
  tracks: readonly Track[],
  lessonId: string,
): { track: Track; lesson: Lesson } | undefined {
  for (const track of tracks) {
    const lesson = trackLessons(track).find((candidate) => candidate.id === lessonId);
    if (lesson) return { track, lesson };
  }

  return undefined;
}

// The addresses of a track's page and of a lesson's page. A slug is all they take, so the game's
// outlines of the tracks can ask as well.
export function trackPath(track: Pick<Track, "slug">): string {
  return `/tracks/${track.slug}`;
}

export function lessonPath(track: Pick<Track, "slug">, lesson: Pick<Lesson, "slug">): string {
  return `${trackPath(track)}/${lesson.slug}`;
}

// Every page of the site: the home page, the worlds (the hub, each map and its levels), the
// reference (the catalog), the game, then each track followed by its lessons. The sitemap lists
// them, and the Lighthouse gate in CI measures them.
export function sitePaths(tracks: readonly Track[], worlds: readonly World[]): string[] {
  return [
    "/",
    ...worldPaths(worlds),
    "/tracks",
    "/game",
    ...gameIslands.map((island) => gamePath(island)),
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

// All the XP that can be earned: every lesson, task and flawless quiz, every level of the game
// in every track, and every level of the worlds won without a paid hint.
export function courseXp(tracks: readonly Track[], worlds: readonly World[]): number {
  const levels = worlds.reduce((sum, world) => sum + world.levels.length, 0);

  return tracks
    .flatMap(trackLessons)
    .reduce(
      (sum, lesson) => sum + LESSON_XP + PERFECT_QUIZ_BONUS + lesson.tasks.length * TASK_XP,
      tracks.length * GAME_LEVELS * GAME_LEVEL_XP + levels * WORLD_LEVEL_XP,
    );
}

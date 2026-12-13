// Pure lookups over the learning worlds (content/<language>/worlds/).

import type { Level, World } from "@/content/world-schema";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";

// The hub of the worlds: the game is the way into the course.
export const PLAY_PATH = "/play";

// The direction a world belongs to, whose island's colours paint its map and its levels: a
// world's id is its track's, and so its island's slug. A world of no direction takes the Web's.
export function worldDirection(world: Pick<World, "id">): IslandSlug {
  return islandOrder.find((slug) => slug === world.id) ?? "web";
}

export function worldPath(world: World): string {
  return `${PLAY_PATH}/${world.slug}`;
}

export function levelPath(world: World, level: Level): string {
  return `${worldPath(world)}/${level.slug}`;
}

export function findWorld(worlds: readonly World[], slug: string): World | undefined {
  return worlds.find((world) => world.slug === slug);
}

export type FoundLevel = { level: Level; number: number; previous?: Level; next?: Level };

export function findLevel(world: World, slug: string): FoundLevel | undefined {
  const index = world.levels.findIndex((level) => level.slug === slug);
  if (index < 0) return undefined;

  return {
    level: world.levels[index],
    number: index + 1,
    previous: index > 0 ? world.levels[index - 1] : undefined,
    next: index + 1 < world.levels.length ? world.levels[index + 1] : undefined,
  };
}

// Every page of the worlds: the hub, then each world's map and its levels.
export function worldPaths(worlds: readonly World[]): string[] {
  return [
    PLAY_PATH,
    ...worlds.flatMap((world) => [
      worldPath(world),
      ...world.levels.map((level) => levelPath(world, level)),
    ]),
  ];
}

// The level that plays a reference lesson, if one does: the lesson page links to it.
export function levelForLesson(
  worlds: readonly World[],
  lessonId: string,
): { world: World; level: Level } | undefined {
  for (const world of worlds) {
    const level = world.levels.find((candidate) => candidate.lessonId === lessonId);
    if (level) return { world, level };
  }

  return undefined;
}

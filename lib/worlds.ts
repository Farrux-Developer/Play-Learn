// Pure lookups over the learning worlds (content/<language>/worlds/).

import type { Level, World } from "@/content/world-schema";

// The hub of the worlds: the game is the way into the course.
export const PLAY_PATH = "/play";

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

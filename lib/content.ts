import directionsData from "@/content/directions.json";

// The learning directions the hero section shows, one island each.
export const directionIds = ["web", "ai", "backend", "game-dev"] as const;

export type DirectionId = (typeof directionIds)[number];

export type Direction = {
  id: DirectionId;
  title: string;
};

export function isDirectionId(id: string): id is DirectionId {
  return (directionIds as readonly string[]).includes(id);
}

// JSON gives plain strings, so each id is checked: an unknown one fails the build.
export function parseDirections(data: readonly { id: string; title: string }[]): Direction[] {
  return data.map(({ id, title }) => {
    if (!isDirectionId(id)) throw new Error(`Unknown learning direction: ${id}`);

    return { id, title };
  });
}

export const directions: readonly Direction[] = parseDirections(directionsData);

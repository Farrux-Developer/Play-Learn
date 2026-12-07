// The badges and the robot's paints, derived from the stages won. Nothing new is saved: they follow
// the facts, so they sync with them and two devices agree.

import { type IslandSlug, islandOrder } from "@/lib/game/biomes";
import { GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import type { Completions } from "@/lib/progress/data";

export type BadgeId = "first-stage" | `island-${IslandSlug}` | "all-islands";

// Whether an island's last stage, the one with the bug monster, is won.
export function isIslandBeaten(won: Completions, island: string): boolean {
  return Object.hasOwn(won, gameLevelId(island, GAME_LEVELS));
}

function hasAnyStage(won: Completions): boolean {
  return islandOrder.some((island) =>
    Array.from({ length: GAME_LEVELS }, (_, index) => gameLevelId(island, index + 1)).some((id) =>
      Object.hasOwn(won, id),
    ),
  );
}

// Every badge in the order the lobby shows them, and whether it is earned.
export function badges(won: Completions): { id: BadgeId; isEarned: boolean }[] {
  return [
    { id: "first-stage", isEarned: hasAnyStage(won) },
    ...islandOrder.map((island) => ({
      id: `island-${island}` as const,
      isEarned: isIslandBeaten(won, island),
    })),
    {
      id: "all-islands",
      isEarned: islandOrder.every((island) => isIslandBeaten(won, island)),
    },
  ];
}

export type PaintId = "classic" | IslandSlug | "gold";

export type Paint = {
  id: PaintId;
  // The body's colour and the colour of its trim (the head's frame, the hands, the feet).
  body: string;
  trim: string;
};

// The classic paint is the site's blue; an island's is its biome's; gold is for all four.
export const paints: readonly Paint[] = [
  { id: "classic", body: "#2563eb", trim: "#e2e8f0" },
  { id: "web", body: "#16a34a", trim: "#fef9c3" },
  { id: "ai", body: "#7c3aed", trim: "#f5d0fe" },
  { id: "backend", body: "#0e7490", trim: "#cbd5e1" },
  { id: "game-dev", body: "#ea580c", trim: "#ffe4e6" },
  { id: "gold", body: "#eab308", trim: "#fefce8" },
];

export function isPaintUnlocked(won: Completions, paint: PaintId): boolean {
  if (paint === "classic") return true;
  if (paint === "gold") return islandOrder.every((island) => isIslandBeaten(won, island));

  return isIslandBeaten(won, paint);
}

// The paint to draw: the chosen one if it is unlocked, else the classic one.
export function paintToWear(won: Completions, chosen: string): Paint {
  const paint = paints.find((candidate) => candidate.id === chosen);

  return paint && isPaintUnlocked(won, paint.id) ? paint : paints[0];
}

// What changed in a level's scene, as notes that the page puts into words for a screen reader
// (components/world/scene-status.tsx). The scene is the feedback, so it must be heard as well.

import type { SceneState } from "@/lib/world/scene-state";

export type SceneNote =
  | { kind: "bridge"; solid: number; cracked: number; total: number }
  | { kind: "platform"; width: number; depth: number }
  | { kind: "noPlatform" }
  | { kind: "stones"; count: number; reach: number }
  | { kind: "noStones" }
  | { kind: "sign"; text: string }
  | { kind: "noSign" }
  | { kind: "crossed" };

const tenth = (metres: number) => Math.round(metres * 10) / 10;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function sceneNotes(before: SceneState, after: SceneState): SceneNote[] {
  const notes: SceneNote[] = [];

  if (!same(before.planks, after.planks) || !same(before.plankColors, after.plankColors)) {
    notes.push({
      kind: "bridge",
      solid: after.planks.filter((plank) => plank === "solid").length,
      cracked: after.planks.filter((plank) => plank === "cracked").length,
      total: after.planks.length,
    });
  }
  if (!same(before.platform, after.platform)) {
    notes.push(
      after.platform
        ? {
            kind: "platform",
            width: tenth(after.platform.width),
            depth: tenth(after.platform.depth),
          }
        : { kind: "noPlatform" },
    );
  }
  if (!same(before.stones, after.stones)) {
    notes.push(
      after.stones.length > 0
        ? {
            kind: "stones",
            count: after.stones.length,
            reach: tenth(Math.max(...after.stones) - Math.min(...after.stones)),
          }
        : { kind: "noStones" },
    );
  }
  if (before.sign !== after.sign) {
    notes.push(after.sign === null ? { kind: "noSign" } : { kind: "sign", text: after.sign });
  }
  if (!before.crossed && after.crossed) notes.push({ kind: "crossed" });

  return notes;
}

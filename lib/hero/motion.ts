import type { IslandLayout } from "@/lib/hero/layout";

export const BOB_HEIGHT = 0.12;

// Longer frames, such as the first one after a pause, are cut short so that nothing jumps.
export const MAX_FRAME_SECONDS = 0.1;

// How far above its place on the ring an island floats after `seconds` of motion.
export function bobOffset(layout: IslandLayout, seconds: number): number {
  return Math.sin(seconds * layout.bobSpeed + layout.bobPhase) * BOB_HEIGHT;
}

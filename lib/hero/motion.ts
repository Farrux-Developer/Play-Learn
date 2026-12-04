import type { IslandLayout } from "@/lib/hero/layout";

export const BOB_HEIGHT = 0.09;

// Longer frames, such as the first one after a pause, are cut short so that nothing jumps.
export const MAX_FRAME_SECONDS = 0.1;

// How far the camera travels when the pointer reaches the edge of the window.
const PARALLAX = { x: 1.8, y: 0.9 };

// An island's pose after `seconds` of motion; `y` is the offset from its resting height.
export function islandPose(layout: IslandLayout, seconds: number) {
  return {
    y: Math.sin(seconds * layout.bobSpeed) * BOB_HEIGHT,
    yaw: layout.yaw + seconds * layout.spinSpeed,
  };
}

function clampToWindow(value: number) {
  return Math.min(1, Math.max(-1, value));
}

// The camera's offset from rest for a pointer at `x`, `y` in [-1, 1], right and down positive.
export function parallaxOffset(pointer: { x: number; y: number }) {
  return {
    x: clampToWindow(pointer.x) * PARALLAX.x,
    y: -clampToWindow(pointer.y) * PARALLAX.y,
  };
}

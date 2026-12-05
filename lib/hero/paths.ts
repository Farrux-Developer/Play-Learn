import { QuadraticBezierCurve3, Vector3 } from "three";
import type { DirectionId } from "@/lib/content";
import { islandLayouts, PATH_ANCHOR_Y, PATH_STROKE, STAGE } from "@/lib/hero/layout";

// How far the middle of a path rises above a straight line between its islands.
const RISE = 0.55;

// Where paths attach: inside the island's rock, so the ends stay hidden while the island bobs.
export function pathAnchor(id: DirectionId) {
  const [x, y, z] = islandLayouts[id].position;

  return new Vector3(x, y + PATH_ANCHOR_Y, z);
}

// Points along the arch from one island to another.
export function pathPoints(from: DirectionId, to: DirectionId, segments = 32): Vector3[] {
  const start = pathAnchor(from);
  const end = pathAnchor(to);
  const control = start.clone().lerp(end, 0.5);
  // A quadratic curve passes halfway between its chord and its control point.
  control.y += RISE * 2;

  return new QuadraticBezierCurve3(start, control, end).getPoints(segments);
}

// Stroke widths in pixels for a stage this wide, scaled as the illustration scales with its box.
export function pathStroke(stageWidth: number) {
  const scale = stageWidth / STAGE.width;

  return { glow: PATH_STROKE.glow * scale, line: PATH_STROKE.line * scale };
}

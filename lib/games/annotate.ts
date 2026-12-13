// The annotation hairline, shared by every game (docs/superpowers/specs/2026-12-11-redesign-design.md,
// sections 5 and 8): clicking an object in a scene, or its row in the game's list, draws a gilt
// leader from the object to a small callout that names it and shows the code or parameter that
// drives it. This file is the pure part, without React or Three.js: what a callout says, and where
// its leader runs. components/games/annotation.tsx draws it.
//
// The leader keeps to the khatam grid, as every drawn line of the site does: from the object it
// climbs at 45° to an elbow, then runs level for a short shoulder into the callout's side. Where
// neither side has room for the callout (a phone), the callout stands above or below the object and
// the leader drops straight into it. Every coordinate is in CSS pixels of the layer that lies over
// the canvas, its origin at the top left.

// What a callout says about one object: its name, and the code or parameter that drives it
// (`<section class="row">`, `cache.get(key)`, `learningRate: 0.5`, `gravity: 9.8`). Each game
// builds its own table, from its words and its mission's state.
export type Annotation = {
  readonly id: string;
  readonly label: string;
  readonly snippet?: string;
};

export type Annotations = ReadonlyMap<string, Annotation>;

// A game's annotations by object id. An id names one object; a second entry with it is a mistake.
export function annotations(entries: readonly Annotation[]): Annotations {
  const byId = new Map<string, Annotation>();
  for (const entry of entries) {
    if (byId.has(entry.id)) throw new Error(`Two annotations share the id "${entry.id}"`);
    byId.set(entry.id, entry);
  }

  return byId;
}

export type Point = { readonly x: number; readonly y: number };
export type Size = { readonly width: number; readonly height: number };

// A point of the scene, projected by its camera into normalised device coordinates (`x` and `y`
// from -1 to 1, `z` from -1, the near plane, to 1, the far one: what three's `Vector3.project`
// gives), as a point of a layer of `size`. Undefined when the point is behind the camera, beyond
// its far plane or outside the view: a callout has nothing to point at.
export function screenPoint(
  ndc: { x: number; y: number; z: number },
  size: Size,
): Point | undefined {
  const inside = (value: number) => Number.isFinite(value) && value >= -1 && value <= 1;
  if (!inside(ndc.x) || !inside(ndc.y) || !inside(ndc.z)) return undefined;

  return { x: ((ndc.x + 1) / 2) * size.width, y: ((1 - ndc.y) / 2) * size.height };
}

export type LeaderOptions = {
  // How far the leader climbs at 45° before its elbow, across and up alike.
  rise?: number;
  // The level run from the elbow into the callout.
  shoulder?: number;
  // The least room kept between the callout and the layer's edges.
  margin?: number;
};

export const LEADER = { rise: 28, shoulder: 16, margin: 8 } as const;

export type Placement = {
  // Where the callout stands: beside the object, or above or below it where neither side has room.
  side: "right" | "left" | "above" | "below";
  // The callout's top left corner, in whole pixels.
  callout: Point;
  // The leader, from the object to the callout's edge: two or three points. Each lies on a half
  // pixel, so that a 1 px line is crisp, and each segment runs at 0°, 45° or 90°. One point only
  // when the callout had to cover the object itself.
  path: readonly Point[];
};

// The middle of the pixel that holds `value`: a 1 px line drawn there covers one pixel exactly.
const crisp = (value: number) => Math.floor(value) + 0.5;

const clamp = (value: number, min: number, max: number) =>
  max < min ? min : Math.min(Math.max(value, min), max);

// Where the callout of an object at `anchor` stands, and how its leader runs, in a layer of
// `layer` size, for a callout of `callout` size. Undefined when the object is outside the layer.
// The callout turns toward the layer's middle: right of an object in the left half, left of one in
// the right half, and its leader climbs from an object in the lower half and falls from one in the
// upper half. It stays inside the layer whenever it fits there.
export function placeAnnotation(
  anchor: Point,
  layer: Size,
  callout: Size,
  options: LeaderOptions = {},
): Placement | undefined {
  const { rise, shoulder, margin } = { ...LEADER, ...options };
  const width = Math.floor(layer.width);
  const height = Math.floor(layer.height);
  if (
    !Number.isFinite(anchor.x) ||
    !Number.isFinite(anchor.y) ||
    anchor.x < 0 ||
    anchor.y < 0 ||
    anchor.x > width ||
    anchor.y > height
  ) {
    return undefined;
  }
  const w = Math.ceil(callout.width);
  const h = Math.ceil(callout.height);
  const ax = crisp(Math.min(anchor.x, width - 0.5));
  const ay = crisp(Math.min(anchor.y, height - 0.5));
  const a: Point = { x: ax, y: ay };

  // The callout turns toward the middle, where the room is the greater: on the other side it could
  // only fit where this one fits too.
  const towardRight = ax <= width / 2;
  const fits = towardRight
    ? ax + rise + shoulder + w <= width - margin
    : ax - rise - shoulder - w >= margin;
  const side = fits ? (towardRight ? "right" : "left") : undefined;
  const up = ay >= height / 2;

  if (side === undefined) {
    // Neither side has room: the callout stands over the object, or under it, and the leader runs
    // straight to it.
    const x = Math.round(clamp(ax - w / 2, margin, width - margin - w));
    const y = Math.round(
      up
        ? clamp(ay - 0.5 - rise - h, margin, height)
        : clamp(ay + 0.5 + rise, 0, height - margin - h),
    );
    // The leader ends half a pixel into the callout's edge, in the row of its border.
    const endY = up ? y + h - 0.5 : y + 0.5;
    const placement = { side: up ? "above" : "below", callout: { x, y } } as const;
    if (up ? endY >= ay : endY <= ay) return { ...placement, path: [a] };
    const drop = { x: ax, y: endY };
    // An object near the layer's edge can lie beyond a callout kept inside it: the leader turns
    // once more, level, into the callout's corner.
    const edgeX = clamp(ax, x + 0.5, x + w - 0.5);

    return { ...placement, path: edgeX === ax ? [a, drop] : [a, drop, { x: edgeX, y: endY }] };
  }

  const right = side === "right";
  // The callout is centred on the elbow, inside the layer; the elbow then stays within the
  // callout's height, and the climb shortens as much as it must to keep its 45°.
  const wanted = up ? ay - rise : ay + rise;
  const y = Math.round(clamp(wanted - h / 2, margin, height - margin - h));
  const inset = Math.min(8, h / 2);
  const elbowY = crisp(clamp(wanted, y + inset, y + h - inset));
  const climb = Math.abs(elbowY - ay);
  const elbowX = right ? ax + climb : ax - climb;
  const x = Math.round(
    clamp(
      right ? elbowX + shoulder - 0.5 : elbowX - shoulder + 0.5 - w,
      margin,
      width - margin - w,
    ),
  );
  const endX = right ? x + 0.5 : x + w - 0.5;
  const elbow = { x: elbowX, y: elbowY };
  // A callout pushed back over its elbow covers the shoulder: the leader ends at the elbow.
  const hasShoulder = right ? endX > elbowX : endX < elbowX;
  const path: Point[] = [a];
  if (climb > 0) path.push(elbow);
  if (hasShoulder) path.push({ x: endX, y: elbowY });

  return { side, callout: { x, y }, path };
}

// A leader as the `d` of an SVG path.
export function leaderPath(path: readonly Point[]): string {
  return path
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${String(x)} ${String(y)}`)
    .join("");
}

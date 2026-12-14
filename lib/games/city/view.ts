// The one camera through which Coder City is seen, as plain numbers: the still picture
// (components/games/city/city-picture.tsx) projects the city through it, and the 3D scene
// (components/three/coder-city-scene.tsx) places its orthographic camera by it, so the scene
// takes over from the picture without a jump. Pure, without Three.js.

import type { Building, CityModel } from "@/lib/games/city/model";
import { framingFrom } from "@/lib/scene-kit/camera";

export type Vec3 = readonly [number, number, number];

// How many units of the city the view is wide, and its shape.
export const VIEW_WIDTH = 34;
const VIEW_ASPECT = 16 / 10;
export const VIEW_HEIGHT = VIEW_WIDTH / VIEW_ASPECT;

// The island under the plot: how far it reaches from the middle, and its thickness.
export const ISLAND_RADIUS = 17.5;
const ISLAND_DEPTH = 1.6;

const TARGET: Vec3 = [0, 0.4, -0.6];
const DIRECTION: Vec3 = [0.5, 1.05, 1.15];
const DISTANCE = 40;

const length = (v: Vec3) => Math.hypot(v[0], v[1], v[2]);
const scale = (v: Vec3, by: number): Vec3 => [v[0] * by, v[1] * by, v[2] * by];
const normalise = (v: Vec3) => scale(v, 1 / length(v));
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

const back = normalise(DIRECTION);
const right = normalise(cross([0, 1, 0], back));
const up = cross(back, right);

// Where the scene's camera rests, and how near and far the learner may take it.
export const cityFraming = framingFrom(
  [TARGET[0] + back[0] * DISTANCE, TARGET[1] + back[1] * DISTANCE, TARGET[2] + back[2] * DISTANCE],
  TARGET,
  { viewWidth: VIEW_WIDTH, zoom: { min: 0.7, max: 2.6 } },
);

// A point of the city on the picture, in units from the centre, y down.
function project(point: Vec3): [number, number] {
  const offset = minus(point, TARGET);

  return [dot(offset, right), -dot(offset, up)];
}

// From how wide a building is a long one, in units.
const LONG = 8;

export type CityLabel = {
  key: string;
  name: string;
  at: Vec3;
  // The same place on the picture, in percent of its width and height.
  left: number;
  top: number;
};

// The names in the city, so that a tag or a class in the code can be found in it: one over the first
// building of each name, and at the front corner of a piece of land, clear of what stands on it.
export function labelsOf({ buildings }: CityModel): CityLabel[] {
  const named = new Set<string>();

  return buildings.flatMap((building) => {
    const { key, name, kind, x, z, width, depth, base, height, falls } = building;
    if (falls || named.has(name)) return [];
    named.add(name);
    const top = base + height;
    const at: Vec3 =
      kind === "plot"
        ? [x - width / 2 + 1, top, z + depth / 2]
        : kind === "road"
          ? [x + width / 2 - 1, top, z]
          : // Long buildings behind one another take their names at different places along them.
            width > LONG
            ? [x + width * (0.28 * (named.size % 3) - 0.28), top, z + depth / 2]
            : [x, top + 0.3, z];
    const [across, down] = project(at);

    return [
      {
        key,
        name,
        at,
        left: 50 + (across / VIEW_WIDTH) * 100,
        top: 50 + (down / VIEW_HEIGHT) * 100,
      },
    ];
  });
}

// How far a point is from the camera, for drawing far things first.
export function depthOf(point: Vec3): number {
  return -dot(minus(point, TARGET), back);
}

type Face = { points: [number, number][]; shade: number };

// The faces of a building's box that face the camera, its lid last, each with how much light it
// catches (0 to 1).
export function boxFaces(
  building: Pick<Building, "x" | "z" | "width" | "depth" | "base" | "height" | "turn">,
): Face[] {
  const { x, z, width, depth, base, height, turn } = building;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const corner = (dx: number, dz: number, y: number): Vec3 => [
    x + dx * cos + dz * sin,
    y,
    z - dx * sin + dz * cos,
  ];
  const w = width / 2;
  const d = depth / 2;
  const top = base + height;
  // The four sides, each by its two bottom corners in order and its outward normal.
  const sides: [Vec3, Vec3, Vec3][] = [
    [corner(-w, d, base), corner(w, d, base), [sin, 0, cos]],
    [corner(w, d, base), corner(w, -d, base), [cos, 0, -sin]],
    [corner(w, -d, base), corner(-w, -d, base), [-sin, 0, -cos]],
    [corner(-w, -d, base), corner(-w, d, base), [-cos, 0, sin]],
  ];
  const light: Vec3 = normalise([0.4, 1, 0.7]);
  const faces: Face[] = sides
    .filter(([, , normal]) => dot(normal, back) > 0)
    .map(([a, b, normal]) => ({
      points: ([a, b, [b[0], top, b[2]], [a[0], top, a[2]]] as const).map((point) =>
        project(point),
      ),
      shade: 0.45 + 0.4 * Math.max(0, dot(normal, light)),
    }));
  faces.push({
    points: [corner(-w, d, top), corner(w, d, top), corner(w, -d, top), corner(-w, -d, top)].map(
      (point) => project(point),
    ),
    shade: 1,
  });

  return faces;
}

// The island the plot lies on, seen from above: its top, and the shade of its edge under it.
export function islandRings(): [top: [number, number][], edge: [number, number][]] {
  const ring = (radius: number, y: number) =>
    Array.from({ length: 8 }, (_, index) => {
      const angle = ((index + 0.5) / 8) * Math.PI * 2;

      return project([Math.sin(angle) * radius, y, Math.cos(angle) * radius]);
    });

  return [ring(ISLAND_RADIUS, 0), ring(ISLAND_RADIUS * 0.96, -ISLAND_DEPTH)];
}

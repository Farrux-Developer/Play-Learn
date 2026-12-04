// The four islands, built from code: a custom rock topped with boxes, spheres and tori.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Euler,
  Matrix4,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import type { DirectionId } from "@/lib/content";
import { neutrals, palette } from "@/lib/design-tokens";
import { islandLayouts, type Vec3 } from "@/lib/hero/layout";

// One colored piece of an island, in the island's own space. The layer orders the pieces in the
// flat illustration: 0 for the underside, 1 for the top of the rock, 2 for what stands on it.
export type IslandPart = { geometry: BufferGeometry; color: Color; layer: 0 | 1 | 2 };

const ROCK_SIDES = 7;
const ROCK_RADIUS = 1.15;

// A small seeded generator (mulberry32): the server and the browser must build the same rock.
function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The rock's faces, three corners each: the flat top, the cliff under its edge, and the point
// that tapers away below.
function rockFaces(seed: number) {
  const random = seededRandom(seed);
  const jitter = (spread: number) => 1 + (random() - 0.5) * spread;
  const ring = (radius: number, y: number, turn: number, spread: number) =>
    Array.from({ length: ROCK_SIDES }, (_, side) => {
      const angle = ((side + turn) / ROCK_SIDES) * Math.PI * 2;
      const reach = radius * jitter(spread);

      return new Vector3(Math.cos(angle) * reach, y, Math.sin(angle) * reach);
    });

  const rim = ring(ROCK_RADIUS, 0, 0, 0.18);
  const lip = rim.map((corner) => new Vector3(corner.x * 0.93, -0.26, corner.z * 0.93));
  const waist = ring(ROCK_RADIUS * 0.55, -0.85, 0.5, 0.35);
  const tip = new Vector3((random() - 0.5) * 0.3, -1.55, (random() - 0.5) * 0.3);
  const top = new Vector3(0, 0, 0);

  // Neighbour on the ring, wrapping around.
  const at = (points: Vector3[], side: number) => points[side % ROCK_SIDES] ?? top;

  const cap: Vector3[] = [];
  const cliff: Vector3[] = [];
  const under: Vector3[] = [];
  for (let side = 0; side < ROCK_SIDES; side += 1) {
    const [rimHere, rimNext] = [at(rim, side), at(rim, side + 1)];
    const [lipHere, lipNext] = [at(lip, side), at(lip, side + 1)];
    const [waistHere, waistNext] = [at(waist, side), at(waist, side + 1)];

    // Corners run counter-clockwise as seen from outside, so each face looks outward.
    cap.push(top, rimNext, rimHere);
    cliff.push(rimHere, rimNext, lipHere, rimNext, lipNext, lipHere);
    under.push(lipHere, lipNext, waistHere, lipNext, waistNext, waistHere);
    under.push(waistHere, waistNext, tip);
  }

  return { cap, cliff, under };
}

function fromCorners(corners: readonly Vector3[]) {
  const geometry = new BufferGeometry().setFromPoints([...corners]);
  geometry.computeVertexNormals();

  return geometry;
}

export function createRockGeometry(seed: number): BufferGeometry {
  const { cap, cliff, under } = rockFaces(seed);

  return fromCorners([...cap, ...cliff, ...under]);
}

// Moves a primitive into place and unshares its corners, so that each face has its own.
function placed(shape: BufferGeometry, position: Vec3, rotation: Vec3 = [0, 0, 0]) {
  const matrix = new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromEuler(new Euler(...rotation)),
    new Vector3(1, 1, 1),
  );
  shape.applyMatrix4(matrix);
  if (!shape.index) return shape;

  const unshared = shape.toNonIndexed();
  shape.dispose();

  return unshared;
}

function mix(from: string, to: string, amount: number) {
  return new Color(from).lerp(new Color(to), amount);
}

const box = (width: number, height: number, depth: number) => new BoxGeometry(width, height, depth);
const ball = (radius: number, around = 8, down = 6) => new SphereGeometry(radius, around, down);
const ringShape = (radius: number, tube: number, around = 24) =>
  new TorusGeometry(radius, tube, 4, around);

function part(shape: BufferGeometry, color: Color, position: Vec3, rotation?: Vec3): IslandPart {
  return { geometry: placed(shape, position, rotation), color, layer: 2 };
}

type Tones = { accent: Color; light: Color; dark: Color; white: Color };

// What stands on top of each island.
const decorations: Record<DirectionId, (tones: Tones) => IslandPart[]> = {
  // A globe in its orbit, between two browser windows.
  web: ({ accent, light, dark, white }) => [
    part(box(0.5, 0.12, 0.5), dark, [0, 0.06, 0]),
    part(box(0.1, 0.3, 0.1), light, [0, 0.26, 0]),
    part(ball(0.42, 10, 7), accent, [0, 0.82, 0]),
    part(ringShape(0.64, 0.045), light, [0, 0.82, 0], [1.9, 0.35, 0]),
    part(box(0.5, 0.34, 0.05), white, [-0.68, 0.34, 0.3], [0, 0.5, 0]),
    part(box(0.5, 0.08, 0.07), accent, [-0.68, 0.49, 0.3], [0, 0.5, 0]),
    part(box(0.36, 0.26, 0.05), light, [0.7, 0.24, -0.28], [0, -0.6, 0]),
  ],
  // A core wrapped in two rings, with a few neurons around it.
  ai: ({ accent, light, dark, white }) => [
    part(box(0.6, 0.16, 0.6), dark, [0, 0.08, 0], [0, 0.78, 0]),
    part(ball(0.34), light, [0, 0.9, 0]),
    part(ringShape(0.6, 0.035), accent, [0, 0.9, 0], [1.35, 0.2, 0]),
    part(ringShape(0.5, 0.03, 20), accent, [0, 0.9, 0], [0.35, 0.9, 0]),
    part(ball(0.11, 6, 4), white, [-0.75, 0.35, 0.35]),
    part(ball(0.1, 6, 4), light, [0.7, 0.45, 0.3]),
    part(ball(0.12, 6, 4), accent, [0.35, 0.25, -0.65]),
    part(ball(0.09, 6, 4), light, [-0.45, 0.3, -0.6]),
  ],
  // A server rack with status lights and an antenna, next to a spare unit.
  backend: ({ accent, light, dark, white }) => {
    const lamp = new Color(palette.warning);
    const slot = new Color(neutrals.background);
    const units = [0.14, 0.42, 0.7].flatMap((height, index) => [
      part(box(0.95, 0.24, 0.62), index === 1 ? dark : accent, [0, height, 0]),
      part(box(0.1, 0.07, 0.04), white, [-0.3, height, 0.32]),
      part(box(0.1, 0.07, 0.04), lamp, [-0.13, height, 0.32]),
      part(box(0.34, 0.05, 0.04), slot, [0.2, height, 0.32]),
    ]);

    return [
      ...units,
      part(box(0.05, 0.36, 0.05), light, [0.3, 1.0, -0.1]),
      part(ball(0.09, 6, 4), light, [0.3, 1.21, -0.1]),
      part(box(0.36, 0.46, 0.36), dark, [-0.74, 0.23, -0.35], [0, 0.4, 0]),
    ];
  },
  // Building blocks, a coin and a joystick.
  "game-dev": ({ accent, light, dark, white }) => {
    const rose = new Color(palette.destructive);

    return [
      part(box(0.42, 0.42, 0.42), accent, [-0.38, 0.21, 0.05]),
      part(box(0.42, 0.42, 0.42), rose, [0.08, 0.21, 0.22]),
      part(box(0.42, 0.42, 0.42), light, [-0.15, 0.63, 0.14], [0, 0.3, 0]),
      part(box(0.3, 0.3, 0.3), dark, [0.55, 0.15, -0.38], [0, -0.35, 0]),
      part(ringShape(0.26, 0.085, 16), light, [0.55, 0.74, 0.1], [0, -0.45, 0]),
      part(box(0.08, 0.42, 0.08), white, [-0.6, 0.5, -0.42]),
      part(ball(0.13), rose, [-0.6, 0.77, -0.42]),
    ];
  },
};

export function createIslandParts(id: DirectionId): IslandPart[] {
  const { color, seed } = islandLayouts[id];
  const { background, foreground } = neutrals;
  const { cap, cliff, under } = rockFaces(seed);
  const tones: Tones = {
    accent: new Color(color),
    light: mix(color, foreground, 0.5),
    dark: mix(color, background, 0.45),
    white: new Color(foreground),
  };

  return [
    { geometry: fromCorners(under), color: mix(color, background, 0.72), layer: 0 },
    { geometry: fromCorners(cliff), color: mix(color, background, 0.5), layer: 0 },
    { geometry: fromCorners(cap), color: mix(color, background, 0.22), layer: 1 },
    ...decorations[id](tones),
  ];
}

// All of an island's parts in one geometry with a color per vertex: one draw call per island.
export function createIslandGeometry(id: DirectionId): BufferGeometry {
  const parts = createIslandParts(id);
  const total = parts.reduce(
    (sum, { geometry }) => sum + geometry.getAttribute("position").count,
    0,
  );
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);

  let vertex = 0;
  for (const { geometry, color } of parts) {
    const position = geometry.getAttribute("position");
    for (let index = 0; index < position.count; index += 1) {
      positions.set([position.getX(index), position.getY(index), position.getZ(index)], vertex * 3);
      color.toArray(colors, vertex * 3);
      vertex += 1;
    }
    geometry.dispose();
  }

  const merged = new BufferGeometry();
  merged.setAttribute("position", new BufferAttribute(positions, 3));
  merged.setAttribute("color", new BufferAttribute(colors, 3));
  merged.computeVertexNormals();

  return merged;
}

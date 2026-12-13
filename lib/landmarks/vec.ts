// Points, directions and placements as plain tuples. The landmarks are built from these alone, so
// the server's still and the browser's scene read the same numbers without Three.js.

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// A unit vector along `a`; the zero vector stays zero rather than turning into NaN.
export function normalize(a: Vec3): Vec3 {
  const size = length(a);

  return size === 0 ? [0, 0, 0] : scale(a, 1 / size);
}

// Where a part is put: scaled first, then turned (about x, then y, then z, as Three.js's "XYZ"
// Euler order applies them to a point: z first), then moved.
export type Transform = {
  readonly position?: Vec3;
  readonly rotation?: Vec3;
  readonly scale?: Vec3 | number;
};

function rotate(point: Vec3, [x, y, z]: Vec3): Vec3 {
  let [px, py, pz] = point;
  if (z !== 0) {
    const [c, s] = [Math.cos(z), Math.sin(z)];
    [px, py] = [px * c - py * s, px * s + py * c];
  }
  if (y !== 0) {
    const [c, s] = [Math.cos(y), Math.sin(y)];
    [px, pz] = [px * c + pz * s, -px * s + pz * c];
  }
  if (x !== 0) {
    const [c, s] = [Math.cos(x), Math.sin(x)];
    [py, pz] = [py * c - pz * s, py * s + pz * c];
  }

  return [px, py, pz];
}

const scaleOf = (transform: Transform): Vec3 => {
  const factor = transform.scale ?? 1;

  return typeof factor === "number" ? [factor, factor, factor] : factor;
};

export function applyTransform(point: Vec3, transform: Transform): Vec3 {
  const [sx, sy, sz] = scaleOf(transform);
  const turned = rotate(
    [point[0] * sx, point[1] * sy, point[2] * sz],
    transform.rotation ?? [0, 0, 0],
  );

  return add(turned, transform.position ?? [0, 0, 0]);
}

// A mirror (an odd number of negative scale factors) turns a face inside out.
export function mirrors(transform: Transform) {
  const [sx, sy, sz] = scaleOf(transform);

  return sx * sy * sz < 0;
}

// A turn of `angle` radians about the vertical axis, as the islands turn.
export const yawed = (point: Vec3, angle: number): Vec3 => rotate(point, [0, angle, 0]);

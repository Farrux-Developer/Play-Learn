// A mesh as plain arrays: three corners per triangle, nine numbers of position and nine of colour
// per triangle, no index. Every face has corners of its own, so it shades flat, as low-poly should.
// A later step copies the arrays into a BufferGeometry (the scene) or projects them (the still).
import type { RGB } from "@/lib/landmarks/colour";
import {
  applyTransform,
  cross,
  dot,
  length,
  mirrors,
  normalize,
  sub,
  type Transform,
  type Vec3,
} from "@/lib/landmarks/vec";

export type Mesh = {
  // x, y, z of each corner, counter-clockwise as seen from the front of its face.
  readonly positions: readonly number[];
  // r, g, b (sRGB, 0 to 1) of each corner; the corners of a face share one colour.
  readonly colors: readonly number[];
};

export const triangleCount = (mesh: Mesh) => mesh.positions.length / 9;

function corner(mesh: Mesh, index: number): Vec3 {
  const at = index * 3;

  return [mesh.positions[at] ?? 0, mesh.positions[at + 1] ?? 0, mesh.positions[at + 2] ?? 0];
}

export function triangleAt(mesh: Mesh, face: number): readonly [Vec3, Vec3, Vec3] {
  return [corner(mesh, face * 3), corner(mesh, face * 3 + 1), corner(mesh, face * 3 + 2)];
}

export function colorAt(mesh: Mesh, face: number): RGB {
  const at = face * 9;

  return [mesh.colors[at] ?? 0, mesh.colors[at + 1] ?? 0, mesh.colors[at + 2] ?? 0];
}

// The face's normal, not normalised: its length is twice the face's area.
export function areaNormal([a, b, c]: readonly [Vec3, Vec3, Vec3]): Vec3 {
  return cross(sub(b, a), sub(c, a));
}

export const faceNormal = (triangle: readonly [Vec3, Vec3, Vec3]) =>
  normalize(areaNormal(triangle));

// Collects faces. `facing` turns a face round when its corners would make it look away from
// `outward`, so a primitive only has to know which way is out.
export class MeshBuilder {
  private readonly positions: number[] = [];
  private readonly colors: number[] = [];

  triangle(a: Vec3, b: Vec3, c: Vec3, color: RGB): this {
    this.positions.push(...a, ...b, ...c);
    this.colors.push(...color, ...color, ...color);

    return this;
  }

  // Skips a face with no area, such as a quad that closes onto the axis of a lathe.
  facing(a: Vec3, b: Vec3, c: Vec3, outward: Vec3, color: RGB): this {
    const normal = areaNormal([a, b, c]);
    if (length(normal) < 1e-12) return this;

    return dot(normal, outward) < 0 ? this.triangle(a, c, b, color) : this.triangle(a, b, c, color);
  }

  // A planar four-cornered face, a-b-c-d around its edge.
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, outward: Vec3, color: RGB): this {
    return this.facing(a, b, c, outward, color).facing(a, c, d, outward, color);
  }

  // A convex polygon, as a fan from its first corner.
  polygon(points: readonly Vec3[], outward: Vec3, color: RGB): this {
    for (let index = 1; index + 1 < points.length; index += 1) {
      this.facing(points[0], points[index], points[index + 1], outward, color);
    }

    return this;
  }

  add(mesh: Mesh, ...transforms: readonly Transform[]): this {
    const placed = transforms.reduce(transformMesh, mesh);
    this.positions.push(...placed.positions);
    this.colors.push(...placed.colors);

    return this;
  }

  build(): Mesh {
    return { positions: [...this.positions], colors: [...this.colors] };
  }
}

export function transformMesh(mesh: Mesh, transform: Transform): Mesh {
  const flip = mirrors(transform);
  const positions: number[] = [];
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const [a, b, c] = triangleAt(mesh, face).map((point) => applyTransform(point, transform)) as [
      Vec3,
      Vec3,
      Vec3,
    ];
    positions.push(...a, ...(flip ? c : b), ...(flip ? b : c));
  }

  return { positions, colors: [...mesh.colors] };
}

export function mergeMeshes(meshes: readonly Mesh[]): Mesh {
  const builder = new MeshBuilder();
  for (const mesh of meshes) builder.add(mesh);

  return builder.build();
}

// One normal per corner, for a BufferGeometry: each face's own, so the shading stays flat.
export function flatNormals(mesh: Mesh): number[] {
  const normals: number[] = [];
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const normal = faceNormal(triangleAt(mesh, face));
    normals.push(...normal, ...normal, ...normal);
  }

  return normals;
}

export type Bounds = { readonly min: Vec3; readonly max: Vec3 };

export function meshBounds(mesh: Mesh): Bounds {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let index = 0; index < mesh.positions.length; index += 1) {
    const value = mesh.positions[index] ?? 0;
    const axis = index % 3;
    min[axis] = Math.min(min[axis] ?? Infinity, value);
    max[axis] = Math.max(max[axis] ?? -Infinity, value);
  }

  return { min: min as unknown as Vec3, max: max as unknown as Vec3 };
}

// The furthest any corner reaches from the vertical axis: what an island turning about its own
// axis sweeps.
export function reachFromAxis(mesh: Mesh): number {
  let reach = 0;
  for (let index = 0; index < mesh.positions.length; index += 3) {
    reach = Math.max(reach, Math.hypot(mesh.positions[index] ?? 0, mesh.positions[index + 2] ?? 0));
  }

  return reach;
}

// Checks a part should pass: every number finite, every face of some area.
export function problemsOf(mesh: Mesh): string[] {
  const problems: string[] = [];
  if (mesh.positions.length % 9 !== 0) problems.push("positions are not whole triangles");
  if (mesh.colors.length !== mesh.positions.length) problems.push("colours do not match corners");
  if (!mesh.positions.every(Number.isFinite)) problems.push("a position is not a finite number");
  if (!mesh.colors.every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) {
    problems.push("a colour is outside 0 to 1");
  }
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    if (length(areaNormal(triangleAt(mesh, face))) < 1e-10) {
      problems.push(`face ${face} has no area`);
      break;
    }
  }

  return problems;
}

const key = (point: Vec3) => point.map((value) => Math.round(value * 1e4)).join(",");

// True when every edge is met by exactly one other face, running the other way: the mesh is a
// closed surface whose faces all agree on which side is out. A face turned the wrong way, or a
// hole, breaks it.
export function isClosed(mesh: Mesh): boolean {
  const edges = new Map<string, number>();
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const corners = triangleAt(mesh, face).map(key);
    for (let side = 0; side < 3; side += 1) {
      const [from, to] = [corners[side], corners[(side + 1) % 3]];
      const forward = `${from}>${to}`;
      const backward = `${to}>${from}`;
      const waiting = edges.get(backward) ?? 0;
      if (waiting > 0) edges.set(backward, waiting - 1);
      else edges.set(forward, (edges.get(forward) ?? 0) + 1);
    }
  }

  return [...edges.values()].every((count) => count === 0);
}

// The volume a closed mesh encloses: positive when its faces look outward.
export function signedVolume(mesh: Mesh): number {
  let volume = 0;
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const [a, b, c] = triangleAt(mesh, face);
    volume += dot(a, cross(b, c)) / 6;
  }

  return volume;
}

// A copy of `mesh` placed by each transform in turn, applied in order.
export const placeMesh = (mesh: Mesh, transforms: readonly Transform[]) =>
  transforms.reduce(transformMesh, mesh);

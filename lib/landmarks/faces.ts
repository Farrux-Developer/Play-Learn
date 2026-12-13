// The still draws polygons, not triangles: it keeps the faces that look toward the camera and
// joins neighbouring triangles that lie in one plane and share one colour into one face. Its
// budget counts these faces.
import type { RGB } from "@/lib/landmarks/colour";
import {
  areaNormal,
  colorAt,
  faceNormal,
  type Mesh,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { add, cross, dot, scale, sub, type Vec3 } from "@/lib/landmarks/vec";

export type Face = {
  readonly normal: Vec3;
  readonly color: RGB;
  // The face's outline, one loop per edge round it (a face with a hole has two), each in order.
  readonly loops: readonly (readonly Vec3[])[];
  // The triangles it was joined from.
  readonly triangles: readonly number[];
};

// Corners closer than this are one corner. The landmarks' corners are hundredths of a unit
// apart at the least, and the same corner computed two ways differs by far less.
const SNAP = 1e-6;
// Two neighbours lie in one plane when their normals agree this closely (about 0.08°). They share
// an edge, so parallel normals put them in the same plane: no offset needs comparing.
const PARALLEL = 1 - 1e-6;

// Numbers each distinct corner, treating corners within SNAP of each other as one, so a corner
// that rounding moves by a hair still meets its neighbours.
function cornerIndex() {
  const cells = new Map<string, number[]>();
  const points: Vec3[] = [];
  const cellOf = (value: number) => Math.floor(value / (SNAP * 4));
  const id = (point: Vec3): number => {
    const [cx, cy, cz] = point.map(cellOf);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (const known of cells.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) {
            const other = points[known] ?? point;
            if (Math.hypot(...sub(other, point)) <= SNAP) return known;
          }
        }
      }
    }
    points.push(point);
    const key = `${cx},${cy},${cz}`;
    const cell = cells.get(key);
    if (cell) cell.push(points.length - 1);
    else cells.set(key, [points.length - 1]);

    return points.length - 1;
  };

  return { id, point: (index: number): Vec3 => points[index] ?? [0, 0, 0] };
}

const edgeKey = (a: number, b: number) => (a < b ? `${a}>${b}` : `${b}>${a}`);

// Which triangles of `mesh` face a camera at `eye`.
export function facingTriangles(mesh: Mesh, eye: Vec3): number[] {
  const facing: number[] = [];
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const triangle = triangleAt(mesh, face);
    const centre = scale(add(add(triangle[0], triangle[1]), triangle[2]), 1 / 3);
    if (dot(areaNormal(triangle), sub(eye, centre)) > 1e-9) facing.push(face);
  }

  return facing;
}

const colourKey = (mesh: Mesh, face: number) =>
  colorAt(mesh, face)
    .map((value) => Math.round(value * 255))
    .join(",");

// Joins the given triangles (all of them when `only` is absent) into faces: neighbours across an
// edge, in one plane, of one colour.
export function joinFaces(mesh: Mesh, only?: readonly number[]): Face[] {
  const chosen = only ?? Array.from({ length: triangleCount(mesh) }, (_, face) => face);
  const corners = cornerIndex();
  const ids = new Map<number, readonly [number, number, number]>();
  const normals = new Map<number, Vec3>();
  const colours = new Map<number, string>();
  for (const face of chosen) {
    const triangle = triangleAt(mesh, face);
    ids.set(face, [corners.id(triangle[0]), corners.id(triangle[1]), corners.id(triangle[2])]);
    normals.set(face, faceNormal(triangle));
    colours.set(face, colourKey(mesh, face));
  }

  const parent = new Map<number, number>(chosen.map((face) => [face, face]));
  const find = (face: number): number => {
    let root = face;
    while (parent.get(root) !== root) root = parent.get(root) ?? root;
    parent.set(face, root);

    return root;
  };

  // Triangles of one colour whose normals agree and that share an edge belong to one face.
  const byEdge = new Map<string, number[]>();
  for (const face of chosen) {
    const [a, b, c] = ids.get(face) ?? [0, 0, 0];
    for (const [from, to] of [
      [a, b],
      [b, c],
      [c, a],
    ] as const) {
      const key = edgeKey(from, to);
      const others = byEdge.get(key);
      if (!others) {
        byEdge.set(key, [face]);
        continue;
      }
      for (const other of others) {
        const together =
          colours.get(other) === colours.get(face) &&
          dot(normals.get(other) ?? [0, 0, 0], normals.get(face) ?? [0, 0, 0]) > PARALLEL;
        if (together) parent.set(find(other), find(face));
      }
      others.push(face);
    }
  }

  const groups = new Map<number, number[]>();
  for (const face of chosen) {
    const root = find(face);
    const group = groups.get(root);
    if (group) group.push(face);
    else groups.set(root, [face]);
  }

  return [...groups.values()].map((triangles) => {
    const [first = 0] = triangles;
    const normal = normals.get(first) ?? [0, 0, 0];

    return {
      normal,
      color: colorAt(mesh, first),
      loops: outlineOf(triangles, ids, normal, corners.point).map((loop) =>
        loop.map(corners.point),
      ),
      triangles,
    };
  });
}

// The edges of a group of triangles that no other of them runs back along, chained into loops in
// the triangles' own winding: the outer edge counter-clockwise about the normal, a hole
// clockwise. Where two loops touch at one corner, each turn takes the edge that keeps the face on
// its left, so every loop goes round one piece of the face.
function outlineOf(
  triangles: readonly number[],
  ids: ReadonlyMap<number, readonly [number, number, number]>,
  normal: Vec3,
  point: (index: number) => Vec3,
): number[][] {
  // Each edge counts once per triangle that runs along it; one running back cancels it.
  const net = new Map<string, number>();
  for (const face of triangles) {
    const [a, b, c] = ids.get(face) ?? [0, 0, 0];
    for (const [from, to] of [
      [a, b],
      [b, c],
      [c, a],
    ] as const) {
      const back = `${to}>${from}`;
      const waiting = net.get(back) ?? 0;
      if (waiting > 0) net.set(back, waiting - 1);
      else net.set(`${from}>${to}`, (net.get(`${from}>${to}`) ?? 0) + 1);
    }
  }

  const leaving = new Map<number, number[]>();
  for (const [edge, count] of net) {
    const [from, to] = edge.split(">").map(Number) as [number, number];
    for (let copy = 0; copy < count; copy += 1) {
      const list = leaving.get(from);
      if (list) list.push(to);
      else leaving.set(from, [to]);
    }
  }

  return chainLoops(leaving, normal, point);
}

// How far, turning clockwise about `normal`, `to` lies from `from`: in (0, 2π].
function clockwiseTurn(from: Vec3, to: Vec3, normal: Vec3) {
  const angle = Math.atan2(dot(normal, cross(from, to)), dot(from, to));
  const turn = -angle;

  return turn <= 1e-12 ? turn + Math.PI * 2 : turn;
}

// Follows the outline's edges from corner to corner until each loop closes. At a corner that
// more than one edge leaves, it takes the first edge clockwise from the way back: the edge that
// bounds the same piece of the face as the edge it arrived by.
function chainLoops(
  leaving: Map<number, number[]>,
  normal: Vec3,
  point: (index: number) => Vec3,
): number[][] {
  const loops: number[][] = [];
  for (const [start, ends] of leaving) {
    while (ends.length > 0) {
      const loop = [start];
      let [from, at] = [start, ends.pop() ?? start];
      while (at !== start) {
        loop.push(at);
        const options = leaving.get(at) ?? [];
        if (options.length === 0) break;
        const back = sub(point(from), point(at));
        let best = 0;
        let bestTurn = Infinity;
        options.forEach((to, index) => {
          const turn = clockwiseTurn(back, sub(point(to), point(at)), normal);
          if (turn < bestTurn) [best, bestTurn] = [index, turn];
        });
        const [next = start] = options.splice(best, 1);
        [from, at] = [at, next];
      }
      if (loop.length >= 3) loops.push(loop);
    }
  }

  return loops;
}
// The faces a camera at `eye` sees of `mesh`, joined: what the still would draw.
export const visibleFaces = (mesh: Mesh, eye: Vec3) => joinFaces(mesh, facingTriangles(mesh, eye));

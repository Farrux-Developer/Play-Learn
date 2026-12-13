import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import {
  flatNormals,
  isClosed,
  type Mesh,
  MeshBuilder,
  mergeMeshes,
  meshBounds,
  problemsOf,
  signedVolume,
  transformMesh,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { box } from "@/lib/landmarks/primitives";
import { applyTransform, type Vec3 } from "@/lib/landmarks/vec";

const red: Vec3 = [1, 0, 0];

describe("applyTransform", () => {
  it("places a point as Three.js does: scale, then an XYZ Euler turn, then the move", () => {
    const transform = {
      position: [1, -2, 0.5],
      rotation: [0.3, -1.1, 2.2],
      scale: [1.5, 0.5, 2],
    } as const;
    const matrix = new Matrix4().compose(
      new Vector3(...transform.position),
      new Quaternion().setFromEuler(new Euler(...transform.rotation, "XYZ")),
      new Vector3(...transform.scale),
    );
    for (const point of [
      [1, 2, 3],
      [-0.4, 0, 0.9],
    ] as const) {
      const expected = new Vector3(...point).applyMatrix4(matrix);
      const actual = applyTransform(point, transform);

      expect(actual[0]).toBeCloseTo(expected.x, 10);
      expect(actual[1]).toBeCloseTo(expected.y, 10);
      expect(actual[2]).toBeCloseTo(expected.z, 10);
    }
  });
});

describe("MeshBuilder", () => {
  it("turns a face round so that it looks the way it is told", () => {
    const mesh = new MeshBuilder().facing([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0], red).build();
    const [normal] = flatNormals(mesh).slice(1, 2);

    expect(normal).toBeCloseTo(1);
  });

  it("skips a face with no area", () => {
    const mesh = new MeshBuilder().facing([0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], red).build();

    expect(triangleCount(mesh)).toBe(0);
  });

  it("splits a quad and fans a polygon", () => {
    const mesh = new MeshBuilder()
      .quad([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], red)
      .polygon(
        [
          [0, 0, 1],
          [1, 0, 1],
          [1.5, 1, 1],
          [0.5, 2, 1],
          [-0.5, 1, 1],
        ],
        [0, 0, 1],
        red,
      )
      .build();

    expect(triangleCount(mesh)).toBe(2 + 3);
    expect(problemsOf(mesh)).toEqual([]);
  });
});

describe("closed meshes", () => {
  const cube = box([1, 1, 1], red);

  it("knows a cube is closed and looks outward", () => {
    expect(isClosed(cube)).toBe(true);
    expect(signedVolume(cube)).toBeCloseTo(1);
  });

  it("finds a hole and a face turned inside out", () => {
    const holed: Mesh = { positions: cube.positions.slice(9), colors: cube.colors.slice(9) };
    const [a, b, c] = triangleAt(cube, 0);
    const flipped: Mesh = {
      positions: [...a, ...c, ...b, ...cube.positions.slice(9)],
      colors: cube.colors,
    };

    expect(isClosed(holed)).toBe(false);
    expect(isClosed(flipped)).toBe(false);
  });

  it("keeps a mirrored copy looking outward", () => {
    const mirrored = transformMesh(cube, { scale: [-1, 1, 1], position: [3, 0, 0] });

    expect(isClosed(mirrored)).toBe(true);
    expect(signedVolume(mirrored)).toBeCloseTo(1);
  });

  it("merges, moves and measures", () => {
    const pair = mergeMeshes([cube, transformMesh(cube, { position: [2, 0, 0] })]);

    expect(triangleCount(pair)).toBe(24);
    expect(isClosed(pair)).toBe(true);
    expect(meshBounds(pair)).toEqual({ min: [-0.5, -0.5, -0.5], max: [2.5, 0.5, 0.5] });
  });
});

describe("problemsOf", () => {
  it("reports a corner that is not a number", () => {
    const broken: Mesh = {
      positions: [0, 0, 0, 1, 0, 0, 0, Number.NaN, 0],
      colors: Array(9).fill(0.5),
    };

    expect(problemsOf(broken)).toContain("a position is not a finite number");
  });
});

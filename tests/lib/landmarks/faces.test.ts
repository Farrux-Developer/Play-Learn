import { describe, expect, it } from "vitest";
import { facingTriangles, joinFaces, visibleFaces } from "@/lib/landmarks/faces";
import { MeshBuilder, mergeMeshes, transformMesh } from "@/lib/landmarks/mesh";
import { box, cylinder, prism, polygon, ring } from "@/lib/landmarks/primitives";
import { outlineArea, trianglesArea } from "@/tests/lib/landmarks/outline";

const plaster = [0.9, 0.9, 0.85] as const;

describe("joinFaces", () => {
  it("joins a box's twelve triangles into its six sides, each a loop of four corners", () => {
    const faces = joinFaces(box([1, 1, 1], plaster));

    expect(faces).toHaveLength(6);
    for (const face of faces) {
      expect(face.loops).toHaveLength(1);
      expect(face.loops[0]).toHaveLength(4);
    }
  });

  it("joins a fan into one cap, and keeps faces of another colour apart", () => {
    const octagon = prism(polygon(8, 1), 0, 0.2, (surface, segment) =>
      surface === "side" && segment % 2 === 1 ? [0.2, 0.2, 0.2] : plaster,
    );

    // Two caps and eight sides: alternate sides differ in colour, and no two sides share a plane.
    expect(joinFaces(octagon)).toHaveLength(10);
  });

  it("keeps apart faces that share a plane but not an edge", () => {
    const pair = mergeMeshes([
      box([1, 1, 1], plaster),
      transformMesh(box([1, 1, 1], plaster), { position: [3, 0, 0] }),
    ]);

    expect(joinFaces(pair)).toHaveLength(12);
  });

  it("outlines a ring's top as an outer loop and a hole, wound against each other", () => {
    const band = ring(1, 0.2, 0.1, 16, plaster);
    const top = joinFaces(band).find((face) => face.normal[1] > 0.99);

    expect(top?.loops).toHaveLength(2);
    if (top) expect(outlineArea(top)).toBeCloseTo(trianglesArea(band, top), 9);
  });

  it("keeps a ring's top whole after it is placed far from the origin", () => {
    // Offsets such as 0.095 and 4.795 once fell on a rounding boundary and split the face.
    const band = transformMesh(ring(0.78, 0.04, 0.06, 16, plaster), {
      rotation: [0, 1.234, 0],
      position: [-2.264, 4.795, -1.35],
    });
    const top = joinFaces(band).filter((face) => face.normal[1] > 0.99);

    expect(top).toHaveLength(1);
    expect(top[0]?.loops).toHaveLength(2);
    if (top[0]) expect(outlineArea(top[0])).toBeCloseTo(trianglesArea(band, top[0]), 9);
  });

  it("follows an outline through a corner where its hole touches its edge", () => {
    // A 3 by 3 floor of squares without the middle one and a corner one: the hole meets the
    // outer edge at the corner (2, 2), which two outline edges leave.
    const builder = new MeshBuilder();
    for (let x = 0; x < 3; x += 1) {
      for (let z = 0; z < 3; z += 1) {
        if ((x === 1 && z === 1) || (x === 2 && z === 2)) continue;
        builder.quad(
          [x, 0, z],
          [x + 1, 0, z],
          [x + 1, 0, z + 1],
          [x, 0, z + 1],
          [0, 1, 0],
          plaster,
        );
      }
    }
    const floor = builder.build();
    const faces = joinFaces(floor);

    expect(faces).toHaveLength(1);
    const [face] = faces;
    expect(outlineArea(face)).toBeCloseTo(7, 9);
    // Every outline edge is used once: 12 round the outside and 4 round the hole.
    expect(face.loops.reduce((sum, loop) => sum + loop.length, 0)).toBe(16);
  });
});

describe("visibleFaces", () => {
  it("sees three sides of a box from a corner and one from straight ahead", () => {
    const cube = box([1, 1, 1], plaster);

    expect(visibleFaces(cube, [5, 5, 5])).toHaveLength(3);
    expect(visibleFaces(cube, [0, 0, 9])).toHaveLength(1);
  });

  it("culls the faces turned away, about half of a round solid", () => {
    const drum = cylinder(1, 1, 16, plaster);
    const facing = facingTriangles(drum, [0, 0, 20]);

    expect(facing.length).toBeGreaterThan(14);
    expect(facing.length).toBeLessThan(24);
  });
});

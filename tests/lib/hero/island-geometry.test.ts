import { type BufferGeometry, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { createIslandGeometry, createRockGeometry } from "@/lib/hero/island-geometry";
import { LABEL_HEIGHT } from "@/lib/hero/layout";

function vertices(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position");

  return Array.from({ length: position.count }, (_, index) =>
    new Vector3().fromBufferAttribute(position, index),
  );
}

function triangles(geometry: BufferGeometry): [Vector3, Vector3, Vector3][] {
  const position = geometry.getAttribute("position");
  const corner = (index: number) => new Vector3().fromBufferAttribute(position, index);

  return Array.from({ length: position.count / 3 }, (_, face) => [
    corner(face * 3),
    corner(face * 3 + 1),
    corner(face * 3 + 2),
  ]);
}

describe("createRockGeometry", () => {
  it("builds the rock with every face pointing outward", () => {
    const inside = new Vector3(0, -0.5, 0);
    const faces = triangles(createRockGeometry(7));

    expect(faces.length).toBeGreaterThan(30);
    for (const [a, b, c] of faces) {
      const normal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
      const outward = new Vector3().add(a).add(b).add(c).divideScalar(3).sub(inside);

      expect(normal.dot(outward)).toBeGreaterThan(0);
    }
  });

  it("shapes a different rock for each seed", () => {
    expect(vertices(createRockGeometry(1))).not.toEqual(vertices(createRockGeometry(2)));
  });
});

describe.each(directionIds)("createIslandGeometry(%s)", (id) => {
  it("colors every vertex", () => {
    const geometry = createIslandGeometry(id);
    const { count } = geometry.getAttribute("position");

    expect(count % 3).toBe(0);
    expect(geometry.getAttribute("color").count).toBe(count);
  });

  it("stays low-poly: under 900 triangles", () => {
    expect(triangles(createIslandGeometry(id)).length).toBeLessThan(900);
  });

  it("keeps to its own space, below its label", () => {
    for (const vertex of vertices(createIslandGeometry(id))) {
      expect(Math.hypot(vertex.x, vertex.z)).toBeLessThan(1.5);
      expect(vertex.y).toBeLessThan(LABEL_HEIGHT);
    }
  });

  it("is deterministic, so that server and browser build the same island", () => {
    expect(createIslandGeometry(id).getAttribute("position").array).toEqual(
      createIslandGeometry(id).getAttribute("position").array,
    );
  });
});

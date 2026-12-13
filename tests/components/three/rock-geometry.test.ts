// The worlds' rock (components/three/rock-geometry.ts): sound, and shaped by its seed alone.
import { type BufferGeometry, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { createRockGeometry } from "@/components/three/rock-geometry";

function corners(geometry: BufferGeometry) {
  const position = geometry.getAttribute("position");

  return Array.from({ length: position.count }, (_, index) =>
    new Vector3().fromBufferAttribute(position, index),
  );
}

describe("createRockGeometry", () => {
  it("builds the rock with every face pointing outward", () => {
    const inside = new Vector3(0, -0.5, 0);
    const points = corners(createRockGeometry(7));

    expect(points.length / 3).toBeGreaterThan(30);
    for (let face = 0; face < points.length; face += 3) {
      const [a, b, c] = [points[face], points[face + 1], points[face + 2]];
      const normal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
      const outward = new Vector3().add(a).add(b).add(c).divideScalar(3).sub(inside);

      expect(normal.dot(outward)).toBeGreaterThan(0);
    }
  });

  it("is the same rock for the same seed, and another for another seed", () => {
    expect(corners(createRockGeometry(3))).toEqual(corners(createRockGeometry(3)));
    expect(corners(createRockGeometry(1))).not.toEqual(corners(createRockGeometry(2)));
  });
});

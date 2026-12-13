import { describe, expect, it } from "vitest";
import {
  colorAt,
  faceNormal,
  isClosed,
  meshBounds,
  problemsOf,
  reachFromAxis,
  signedVolume,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { ISLAND, ISLAND_INNER_RADIUS, islandBase } from "@/lib/landmarks/strata";
import { landmarkIds, landmarkTones } from "@/lib/landmarks/tones";

const faces = (mesh: ReturnType<typeof islandBase>) =>
  Array.from({ length: triangleCount(mesh) }, (_, face) => ({
    corners: triangleAt(mesh, face),
    normal: faceNormal(triangleAt(mesh, face)),
    color: colorAt(mesh, face),
  }));

describe.each(landmarkIds)("islandBase(%s)", (id) => {
  const tones = landmarkTones(id);
  const mesh = islandBase(tones, { lod: "scene", seed: 5 });

  it("is a closed solid that looks outward", () => {
    expect(problemsOf(mesh)).toEqual([]);
    expect(isClosed(mesh)).toBe(true);
    expect(signedVolume(mesh)).toBeGreaterThan(0);
  });

  it("fills its island's space: flat on top at y = 0, down to the root's tip", () => {
    const { min, max } = meshBounds(mesh);

    expect(max[1]).toBeCloseTo(0, 10);
    expect(min[1]).toBeCloseTo(-ISLAND.depth, 10);
    expect(reachFromAxis(mesh)).toBeLessThanOrEqual(ISLAND.radius + 1e-9);
    expect(ISLAND_INNER_RADIUS).toBeLessThan(ISLAND.radius);
  });

  it("paints its flat top in the island's top colour", () => {
    const top = faces(mesh).filter(({ corners }) => corners.every(([, y]) => y === 0));

    expect(top.length).toBeGreaterThan(0);
    for (const face of top) {
      expect(face.normal[1]).toBeCloseTo(1);
      expect(face.color).toEqual(tones.top);
    }
  });

  it("lays courses of masonry: alternating bricks in the side colour and stone in the rock", () => {
    const walls = faces(mesh).filter(
      ({ normal, corners }) =>
        Math.abs(normal[1]) < 1e-6 && corners.every(([, y]) => y < -ISLAND.slab + 1e-9 && y > -1),
    );
    const colours = new Set(walls.map(({ color }) => color.join(",")));

    // Two tones in each of the three kinds of course.
    expect(colours.size).toBe(6);
    expect(colours.has(tones.side.join(","))).toBe(true);
    expect(colours.has(tones.rock.join(","))).toBe(true);
  });

  it("steps inward as it goes down, with ledges that face the ground", () => {
    const ledges = faces(mesh).filter(({ normal }) => normal[1] < -0.99);

    expect(ledges.length).toBeGreaterThanOrEqual(ISLAND.courses * 16);
  });
});

describe("islandBase seeds and levels of detail", () => {
  const tones = landmarkTones("web");

  it("is the same every time for one seed", () => {
    expect(islandBase(tones, { lod: "scene", seed: 3 })).toEqual(
      islandBase(tones, { lod: "scene", seed: 3 }),
    );
  });

  it("cuts a different root for another seed, and the same masonry", () => {
    const [one, two] = [3, 4].map((seed) => islandBase(tones, { lod: "scene", seed }));

    expect(one.positions).not.toEqual(two.positions);
    expect(triangleCount(one)).toBe(triangleCount(two));
  });

  it("keeps the still within the scene's triangles", () => {
    expect(triangleCount(islandBase(tones, { lod: "still", seed: 3 }))).toBeLessThanOrEqual(
      triangleCount(islandBase(tones, { lod: "scene", seed: 3 })),
    );
  });
});

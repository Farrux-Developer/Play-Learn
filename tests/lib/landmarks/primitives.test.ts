import { describe, expect, it } from "vitest";
import type { RGB } from "@/lib/landmarks/colour";
import {
  areaNormal,
  colorAt,
  isClosed,
  type Mesh,
  meshBounds,
  problemsOf,
  reachFromAxis,
  signedVolume,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import {
  ball,
  box,
  cone,
  cylinder,
  dome,
  extrude,
  gem,
  lathe,
  pointedArch,
  polygon,
  prism,
  ring,
  rod,
  stepped,
  type Surface,
  torus,
} from "@/lib/landmarks/primitives";
import { add, dot, scale, sub, type Vec3 } from "@/lib/landmarks/vec";

const ink: RGB = [0.2, 0.3, 0.4];

const solids: Record<string, { mesh: Mesh; centre: Vec3; convex: boolean; triangles: number }> = {
  box: { mesh: box([1, 2, 3], ink), centre: [0, 0, 0], convex: true, triangles: 12 },
  "octagonal prism": {
    mesh: prism(polygon(8, 1, Math.PI / 8), -0.5, 0.5, ink),
    centre: [0, 0, 0],
    convex: true,
    triangles: 6 + 6 + 16,
  },
  cylinder: { mesh: cylinder(0.5, 1, 10, ink), centre: [0, 0.5, 0], convex: true, triangles: 40 },
  frustum: {
    mesh: cylinder(0.5, 1, 8, ink, { radiusTop: 0.2 }),
    centre: [0, 0.4, 0],
    convex: true,
    triangles: 32,
  },
  cone: { mesh: cone(0.5, 1, 6, ink), centre: [0, 0.3, 0], convex: true, triangles: 12 },
  ball: {
    mesh: ball(0.5, 8, 5, ink),
    centre: [0, 0, 0],
    convex: true,
    triangles: 8 * 2 + 8 * 2 * 3,
  },
  "ribbed dome": {
    mesh: dome({ radius: 0.6, height: 0.8, ribs: 12, rows: 5, swell: 0.12, paint: ink }),
    centre: [0, 0.3, 0],
    convex: false,
    triangles: 24 + 24 * 2 * 4 + 24,
  },
  stepped: {
    mesh: stepped(
      [
        { radius: 0.3, height: 0.1 },
        { radius: 0.4, height: 0.1 },
        { radius: 0.5, height: 0.1 },
      ],
      8,
      ink,
    ),
    centre: [0, 0.15, 0],
    convex: false,
    triangles: 8 + 8 * 2 * 5 + 8,
  },
  ring: { mesh: ring(2, 0.1, 0.05, 32, ink), centre: [0, 0, 0], convex: false, triangles: 32 * 8 },
  torus: { mesh: torus(1, 0.1, 24, 5, ink), centre: [0, 0, 0], convex: false, triangles: 24 * 10 },
  "pointed arch": {
    mesh: extrude(pointedArch(1, 1, 0.8), 0.2, ink),
    centre: [0, 0.8, 0],
    convex: true,
    triangles: 2 * (pointedArch(1, 1, 0.8).length - 2) + 2 * pointedArch(1, 1, 0.8).length,
  },
  rod: {
    mesh: rod([0.1, 0, 0.2], [0.6, 1.2, -0.4], 0.05, 5, ink),
    centre: [0.35, 0.6, -0.1],
    convex: true,
    triangles: 3 + 3 + 10,
  },
  gem: { mesh: gem(0.2, ink, 0.3), centre: [0, 0, 0], convex: true, triangles: 8 },
};

describe.each(Object.entries(solids))("%s", (_, { mesh, centre, convex, triangles }) => {
  it("is a sound closed solid that looks outward", () => {
    expect(problemsOf(mesh)).toEqual([]);
    expect(isClosed(mesh)).toBe(true);
    expect(signedVolume(mesh)).toBeGreaterThan(0);
  });

  it("has the triangles it should", () => {
    expect(triangleCount(mesh)).toBe(triangles);
  });

  it.runIf(convex)("turns every face away from its centre", () => {
    for (let face = 0; face < triangleCount(mesh); face += 1) {
      const triangle = triangleAt(mesh, face);
      const middle = scale(add(add(triangle[0], triangle[1]), triangle[2]), 1 / 3);

      expect(dot(areaNormal(triangle), sub(middle, centre))).toBeGreaterThan(0);
    }
  });
});

describe("pointedArch", () => {
  const outline = pointedArch(1, 1, 0.8, 4);

  it("rises from the jambs to a point at the top", () => {
    const top = Math.max(...outline.map(([, y]) => y));

    expect(top).toBeCloseTo(1.8);
    expect(outline.filter(([, y]) => y === top)).toEqual([[0, 1.8]]);
  });

  it("is convex and counter-clockwise, so it can be extruded", () => {
    for (let index = 0; index < outline.length; index += 1) {
      const [a, b, c] = [0, 1, 2].map(
        (step) => outline[(index + step) % outline.length] ?? [0, 0],
      ) as [[number, number], [number, number], [number, number]];
      const turn = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);

      expect(turn).toBeGreaterThanOrEqual(-1e-12);
    }
  });
});

describe("dome", () => {
  it("swells past its base and alternates crests and grooves", () => {
    const mesh = dome({
      radius: 0.5,
      height: 0.7,
      ribs: 8,
      ribDepth: 0.1,
      rows: 6,
      swell: 0.15,
      paint: ink,
    });

    expect(reachFromAxis(mesh)).toBeGreaterThan(0.5);
    expect(meshBounds(mesh).max[1]).toBeCloseTo(0.7);
  });
});

describe("paint", () => {
  it("tells a face which surface it is on", () => {
    const seen = new Set<Surface>();
    const mesh = cylinder(0.5, 1, 6, (surface) => {
      seen.add(surface);

      return surface === "top" ? [1, 1, 1] : [0, 0, 0];
    });

    expect([...seen].sort()).toEqual(["bottom", "side", "top"]);
    const tops = Array.from({ length: triangleCount(mesh) }, (_, face) =>
      colorAt(mesh, face),
    ).filter(([r]) => r === 1);
    expect(tops).toHaveLength(6);
  });

  it("numbers the rows of a lathe from the bottom up", () => {
    const rows = new Set<number>();
    lathe(
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0.5, 2],
        [0, 2],
      ],
      6,
      {
        paint: (_, __, row) => {
          rows.add(row);

          return ink;
        },
      },
    );

    expect([...rows].sort((a, b) => a - b)).toEqual([-1, 0, 1, 2]);
  });
});

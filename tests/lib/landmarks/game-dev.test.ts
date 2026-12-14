// The Game Dev landmark, the Usta ustaxonasi: the water wheel that turns one pot per beat, the
// sprite woven row by row, the figure hopping between its platforms, and what it may cost.
import { describe, expect, it } from "vitest";
import { landmarkShare, stillFacesPerIsland } from "@/lib/hero/budget";
import { arrangements } from "@/lib/hero/layout";
import { buildLandmark } from "@/lib/landmarks";
import {
  HOP,
  PLAN_TURN,
  SPRITE,
  spritePixels,
  troughFloorAt,
  USTA,
  ustaxona,
  WEAVE_SECONDS,
  WHEEL_TURN_SECONDS,
} from "@/lib/landmarks/game-dev";
import {
  colorAt,
  type Mesh,
  meshBounds,
  placeMesh,
  reachFromAxis,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import {
  copiesOf,
  copyTransforms,
  meshAt,
  modelDrawCalls,
  modelTriangles,
  type MovingPart,
  shownAt,
  spinAngle,
} from "@/lib/landmarks/model";
import { ISLAND_INNER_RADIUS } from "@/lib/landmarks/strata";
import type { RGB } from "@/lib/landmarks/colour";
import { isGilt, isLamp, landmarkTones } from "@/lib/landmarks/tones";
import { applyTransform, type Vec3, yawed } from "@/lib/landmarks/vec";

const scene = buildLandmark("game-dev", "scene");
const still = buildLandmark("game-dev", "still");
const tones = landmarkTones("game-dev");

const partOf = (model: typeof scene, name: string): MovingPart => {
  const part = model.parts.find((candidate) => candidate.name === name);
  if (!part) throw new Error(`The workshop has no ${name}.`);

  return part;
};

const hasColour = (mesh: Mesh, colour: readonly number[]) => {
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const at = face * 9;
    if (
      colour.every((value, channel) => Math.abs((mesh.colors[at + channel] ?? -1) - value) < 1e-9)
    ) {
      return true;
    }
  }

  return false;
};

// Where a part's copy puts its own origin at `seconds`.
const originAt = (part: MovingPart, copy: number, seconds: number): Vec3 =>
  copyTransforms(part, copy, seconds).reduce<Vec3>(
    (point, transform) => applyTransform(point, transform),
    [0, 0, 0],
  );

const inIsland = (point: Vec3): Vec3 => yawed(point, PLAN_TURN);

describe.each(["wide", "tall"] as const)("the workshop in the %s", (arrangement) => {
  const share = landmarkShare(arrangement);
  const index = arrangements[arrangement].slots.findIndex(({ id }) => id === "game-dev");

  it("costs the scene no more than its share of triangles and draw calls", () => {
    expect(modelTriangles(scene)).toBeLessThanOrEqual(share.triangles);
    expect(modelDrawCalls(scene)).toBeLessThanOrEqual(share.drawCalls);
  });

  it("costs the still no more than its share of faces", () => {
    expect(stillFacesPerIsland(arrangement)[index]).toBeLessThanOrEqual(share.stillFaces);
  });
});

describe("the workshop", () => {
  it.each(["scene", "still"] as const)(
    "keeps its yard, ariq and house on the island's top, nothing over the edge (%s)",
    (lod) => {
      const { body } = ustaxona(lod);

      expect(reachFromAxis(body)).toBeLessThanOrEqual(ISLAND_INNER_RADIUS);
      expect(meshBounds(body).min[1]).toBeGreaterThanOrEqual(0);
    },
  );

  it("paints its forms in the island's tokens, with madder for the details", () => {
    const { body } = ustaxona("scene");
    for (const colour of [tones.side, tones.detail, tones.ganch]) {
      expect(hasColour(body, colour)).toBe(true);
    }
  });

  it("names its moving parts: the wheel, the sprite and the figure; the still has no sprite", () => {
    expect(scene.parts.map(({ name }) => name)).toEqual(["wheel", "sprite", "figure"]);
    expect(still.parts.map(({ name }) => name)).toEqual(["wheel", "figure"]);
  });
});

describe("the wheel", () => {
  const wheel = partOf(scene, "wheel");

  it("turns about its axle, one pot per beat of a second, as a game loop ticks", () => {
    const { motion } = wheel;
    if (motion.kind !== "spin") throw new Error("The wheel does not spin.");

    expect(motion.axis).toBe("x");
    expect(motion.turnSeconds).toBe(WHEEL_TURN_SECONDS);
    expect(motion.steps).toBe(12);
    const pot = (Math.PI * 2) / 12;
    for (let beat = 0; beat < 12; beat += 1) {
      // It moves early in each beat, then rests until the next.
      expect(spinAngle(motion, beat + 0.5)).toBeCloseTo((beat + 1) * pot, 9);
      expect(spinAngle(motion, beat + 0.95)).toBeCloseTo((beat + 1) * pot, 9);
      expect(spinAngle(motion, beat + 0.2)).toBeGreaterThan(beat * pot);
      expect(spinAngle(motion, beat + 0.2)).toBeLessThan((beat + 1) * pot);
    }
  });

  it("stands its axle across the ariq, at its hub", () => {
    const [wx, wz] = USTA.wheel.at;
    const hub = inIsland([wx, USTA.wheel.hub, wz]);
    for (let axis = 0; axis < 3; axis += 1) expect(wheel.pivot[axis]).toBeCloseTo(hub[axis] ?? 0);
    // A disc: thin along the axle (the island's x), as tall as it is wide across it.
    const { min, max } = meshBounds(wheel.mesh);
    expect(max[0] - min[0]).toBeLessThan(0.2);
    expect(max[1] - min[1]).toBeGreaterThan(0.9);
    expect(max[2] - min[2]).toBeCloseTo(max[1] - min[1], 1);
  });

  it("dips its lowest pot into the water at every rest, and never into the ground's depth", () => {
    for (let beat = 0; beat < 12; beat += 1) {
      for (const seconds of [beat + 0.5, beat + 0.15]) {
        const placed = placeMesh(wheel.mesh, copyTransforms(wheel, 0, seconds));
        const { min } = meshBounds(placed);

        expect(min[1]).toBeLessThan(USTA.canal.water);
        expect(min[1]).toBeGreaterThan(-0.02);
      }
    }
  });

  it("pours into a trough that slopes down to the basin on its posts", () => {
    const { from, to, posts } = USTA.trough;

    expect(troughFloorAt(from[0])).toBeCloseTo(from[1]);
    expect(troughFloorAt(to[0])).toBeCloseTo(to[1]);
    expect(from[1]).toBeGreaterThan(to[1] + 0.4);
    // It takes the water beside the wheel's top half.
    expect(from[1]).toBeGreaterThan(USTA.wheel.hub);
    expect(Math.abs(from[0] - USTA.wheel.at[0])).toBeLessThan(USTA.wheel.radius / 2);
    for (const post of posts) {
      expect(post).toBeGreaterThan(from[0]);
      expect(post).toBeLessThan(to[0]);
    }
  });
});

describe("the sprite", () => {
  const sprite = partOf(scene, "sprite");
  const count = SPRITE.join("")
    .split("")
    .filter((cell) => cell === "#").length;

  it("is a square grid of pixels, one copy for each", () => {
    for (const row of SPRITE) expect(row).toHaveLength(SPRITE.length);
    expect(copiesOf(sprite)).toHaveLength(count);
    expect(spritePixels()).toHaveLength(count);
  });

  it("is woven row by row from the bottom, then starts again", () => {
    const shown = (seconds: number) =>
      copiesOf(sprite).filter((_, copy) => shownAt(sprite, copy, seconds)).length;
    const step = WEAVE_SECONDS / (count + 1);

    expect(shown(0)).toBe(0);
    for (let pixel = 1; pixel <= count; pixel += 1) {
      expect(shown(step * pixel + 1e-6)).toBe(pixel);
    }
    expect(shown(WEAVE_SECONDS + 1e-6)).toBe(0);
    // The order of the weave climbs the loom.
    const heights = spritePixels().map(([, y]) => y);
    heights.slice(1).forEach((height, index) => {
      expect(height).toBeGreaterThanOrEqual(heights[index] ?? 0);
    });
  });

  it("sits on the loom's warp, between its uprights and its beams", () => {
    const [lx, lz] = USTA.loom.at;
    for (const [x, y, z] of spritePixels()) {
      expect(Math.abs(x - lx)).toBeLessThan(USTA.loom.half - 0.03);
      expect(y).toBeGreaterThan(0.12);
      expect(y).toBeLessThan(USTA.loom.height - 0.05);
      expect(z).toBeGreaterThan(lz);
    }
    copiesOf(sprite).forEach((_, copy) => {
      const at = originAt(sprite, copy, 0);
      const expected = inIsland(spritePixels()[copy] ?? [0, 0, 0]);
      for (let axis = 0; axis < 3; axis += 1) expect(at[axis]).toBeCloseTo(expected[axis] ?? 0);
    });
  });
});

describe("the figure", () => {
  const figure = partOf(scene, "figure");
  const [first, second] = USTA.platforms;
  const tops = [first, second].map(({ at, top }) => inIsland([at[0], top, at[1]]));

  it("hops from one platform's top to the other's and back", () => {
    const at = (seconds: number) => originAt(figure, 0, seconds);
    for (const [seconds, top] of [
      [0, tops[0]],
      [HOP.hopSeconds, tops[1]],
      [HOP.hopSeconds * 2, tops[0]],
    ] as const) {
      const point = at(seconds);
      for (let axis = 0; axis < 3; axis += 1) expect(point[axis]).toBeCloseTo(top[axis]);
    }
  });

  it("arcs over the gap, never through a platform", () => {
    const highest = Math.max(first.top, second.top);
    for (let tenth = 1; tenth < 10; tenth += 1) {
      const [x, y, z] = originAt(figure, 0, (tenth / 10) * HOP.hopSeconds);

      expect(y).toBeGreaterThan(first.top);
      expect(Math.hypot(x, z)).toBeLessThan(ISLAND_INNER_RADIUS);
    }
    expect(originAt(figure, 0, HOP.hopSeconds / 2)[1]).toBeGreaterThan(highest);
  });
});

describe("the still", () => {
  it("draws fewer triangles and the same forms, in the same place", () => {
    expect(triangleCount(still.body)).toBeLessThan(triangleCount(scene.body));
    expect(triangleCount(partOf(still, "wheel").mesh)).toBeLessThan(
      triangleCount(partOf(scene, "wheel").mesh),
    );
    const [a, b] = [meshBounds(meshAt(scene, 0)), meshBounds(meshAt(still, 0))];
    for (let axis = 0; axis < 3; axis += 1) {
      expect(b.min[axis]).toBeCloseTo(a.min[axis] ?? 0, 1);
      expect(b.max[axis]).toBeCloseTo(a.max[axis] ?? 0, 1);
    }
  });

  it("is built the same way every time", () => {
    expect(ustaxona("scene")).toEqual(ustaxona("scene"));
    expect(ustaxona("still")).toEqual(ustaxona("still"));
  });
});

// The centre of every face of `mesh` whose colour passes `test`.
const centresOf = (mesh: Mesh, test: (colour: RGB) => boolean): Vec3[] => {
  const centres: Vec3[] = [];
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    if (!test(colorAt(mesh, face))) continue;
    const [a, b, c] = triangleAt(mesh, face);
    centres.push([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]);
  }

  return centres;
};

// A point of the island back in the plan, where the loom faces +z.
const inPlan = (point: Vec3): Vec3 => yawed(point, -PLAN_TURN);

describe("the workshop's brass", () => {
  it("crowns each of the loom's uprights with a finial, in the scene", () => {
    const [lx, lz] = USTA.loom.at;
    const { half, height } = USTA.loom;
    const centres = centresOf(scene.body, isGilt).map(inPlan);

    expect(centres.length).toBeGreaterThan(0);
    for (const side of [-1, 1]) {
      expect(centres.some(([x]) => Math.sign(x - lx) === side)).toBe(true);
    }
    for (const [x, y, z] of centres) {
      expect(Math.abs(Math.abs(x - lx) - half)).toBeLessThan(0.03);
      expect(Math.abs(z - lz)).toBeLessThan(0.03);
      expect(y).toBeGreaterThanOrEqual(height - 1e-9);
      expect(y).toBeLessThan(height + 0.07);
    }
  });

  it("caps both ends of the wheel's hub, on its axle, so the caps turn with it", () => {
    const wheel = partOf(scene, "wheel");
    // The wheel's own space: its axle is the island's x through the origin.
    const centres = centresOf(wheel.mesh, isGilt);

    expect(centres.length).toBeGreaterThan(0);
    for (const side of [-1, 1]) {
      expect(centres.some(([x]) => Math.sign(x) === side)).toBe(true);
    }
    for (const [x, y, z] of centres) {
      expect(Math.hypot(y, z)).toBeLessThan(0.035);
      expect(Math.abs(x)).toBeGreaterThan(USTA.wheel.halfGap + 0.02 - 1e-9);
      expect(Math.abs(x)).toBeLessThan(USTA.wheel.halfGap + 0.04);
    }
  });

  it("is left out of the still, which has no room for it", () => {
    expect(centresOf(still.body, isGilt)).toEqual([]);
    expect(centresOf(partOf(still, "wheel").mesh, isGilt)).toEqual([]);
  });
});

describe("the workshop's window", () => {
  it.each(["scene", "still"] as const)(
    "glows behind its lattice, on the house's face toward the yard (%s)",
    (lod) => {
      const { x, z } = USTA.house;
      const centres = centresOf(buildLandmark("game-dev", lod).body, isLamp).map(inPlan);

      expect(centres.length).toBeGreaterThan(0);
      for (const [px, py, pz] of centres) {
        expect(px).toBeGreaterThan(x[0] + 0.36);
        expect(px).toBeLessThan(x[0] + 0.5);
        expect(py).toBeGreaterThan(0.1);
        expect(py).toBeLessThan(0.2);
        expect(pz).toBeGreaterThan(z[1]);
        expect(pz).toBeLessThan(z[1] + 0.02);
      }
    },
  );
});

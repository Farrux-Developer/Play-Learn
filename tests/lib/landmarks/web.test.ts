// The Web landmark, the Firuza dome city: its forms, its windows, and what it may cost.
import { describe, expect, it } from "vitest";
import { landmarkShare, stillFacesPerIsland } from "@/lib/hero/budget";
import { arrangements } from "@/lib/hero/layout";
import { buildLandmark } from "@/lib/landmarks";
import { meshBounds, reachFromAxis, triangleCount } from "@/lib/landmarks/mesh";
import {
  copiesOf,
  glowAt,
  meshAt,
  modelDrawCalls,
  modelTriangles,
  type MovingPart,
} from "@/lib/landmarks/model";
import { ISLAND_INNER_RADIUS } from "@/lib/landmarks/strata";
import { landmarkTones } from "@/lib/landmarks/tones";
import { FIRUZA, firuzaDome } from "@/lib/landmarks/web";
import { applyTransform, type Vec3 } from "@/lib/landmarks/vec";

const scene = buildLandmark("web", "scene");
const still = buildLandmark("web", "still");
const tones = landmarkTones("web");

const windowsOf = (model: typeof scene): MovingPart => {
  const part = model.parts.find(({ name }) => name === "windows");
  if (!part) throw new Error("The Firuza dome has no windows.");

  return part;
};

const lit = (part: MovingPart, seconds: number) =>
  copiesOf(part).filter((_, copy) => glowAt(part, copy, seconds) > 0).length;

const hasColour = (mesh: typeof scene.body, colour: readonly number[]) => {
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

describe.each(["wide", "tall"] as const)("the Firuza dome in the %s", (arrangement) => {
  const share = landmarkShare(arrangement);
  const index = arrangements[arrangement].slots.findIndex(({ id }) => id === "web");

  it("costs the scene no more than its share of triangles and draw calls", () => {
    expect(modelTriangles(scene)).toBeLessThanOrEqual(share.triangles);
    expect(modelDrawCalls(scene)).toBeLessThanOrEqual(share.drawCalls);
  });

  it("costs the still no more than its share of faces", () => {
    expect(stillFacesPerIsland(arrangement)[index]).toBeLessThanOrEqual(share.stillFaces);
  });
});

describe("the Firuza dome", () => {
  it("stands on its island: the dome and the minaret rise well above the top", () => {
    const { max } = meshBounds(scene.body);

    expect(max[1]).toBeGreaterThan(1.5);
    expect(FIRUZA.cornice.top + FIRUZA.dome.height).toBeGreaterThan(1.4);
  });

  it("keeps its buildings on the island's top, nothing over the edge", () => {
    const { body } = firuzaDome("scene");

    expect(reachFromAxis(body)).toBeLessThanOrEqual(ISLAND_INNER_RADIUS);
    expect(meshBounds(body).min[1]).toBeGreaterThanOrEqual(0);
  });

  it("paints its forms in the island's tokens and its trim in wood", () => {
    for (const colour of [tones.top, tones.side, tones.ganch, tones.wood]) {
      expect(hasColour(scene.body, colour)).toBe(true);
    }
  });

  it("has one moving part, the windows, lit saffron one by one on a 4 s loop", () => {
    expect(scene.parts.map(({ name }) => name)).toEqual(["windows"]);
    const windows = windowsOf(scene);

    expect(windows.glow).toBe(true);
    expect(windows.motion).toEqual({ kind: "sequence", periodSeconds: 4, effect: "glow" });
    expect(hasColour(windows.mesh, tones.detail)).toBe(true);

    const count = copiesOf(windows).length;
    const step = 4 / (count + 1);
    expect(count).toBe(20);
    expect(lit(windows, 0)).toBe(0);
    for (let window = 1; window <= count; window += 1) {
      expect(lit(windows, step * window + 1e-6)).toBe(window);
    }
    expect(lit(windows, 4 + 1e-6)).toBe(0);
  });

  it("sets every window in a wall, above the ground and on the island", () => {
    const windows = windowsOf(scene);
    for (const transform of copiesOf(windows)) {
      const centre: Vec3 = applyTransform([0, 0.03, 0], transform);

      expect(centre[1]).toBeGreaterThan(0.05);
      expect(Math.hypot(centre[0], centre[2])).toBeLessThan(ISLAND_INNER_RADIUS);
    }
  });

  it("drops the smallest parts in the still and keeps fewer windows", () => {
    expect(triangleCount(still.body)).toBeLessThan(triangleCount(scene.body));
    expect(copiesOf(windowsOf(still)).length).toBeLessThan(copiesOf(windowsOf(scene)).length);
    expect(modelDrawCalls(still)).toBe(modelDrawCalls(scene));
  });

  it("shows the same forms in the still as in the scene, in the same place", () => {
    const [a, b] = [meshBounds(meshAt(scene, 0)), meshBounds(meshAt(still, 0))];
    for (let axis = 0; axis < 3; axis += 1) {
      expect(b.min[axis]).toBeCloseTo(a.min[axis] ?? 0, 1);
      expect(b.max[axis]).toBeCloseTo(a.max[axis] ?? 0, 1);
    }
  });
});

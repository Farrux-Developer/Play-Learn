// The Backend landmark, the Karvonsaroy: its forms, the crates riding through its gates, and what
// it may cost.
import { describe, expect, it } from "vitest";
import { landmarkShare, stillFacesPerIsland } from "@/lib/hero/budget";
import { arrangements } from "@/lib/hero/layout";
import { buildLandmark } from "@/lib/landmarks";
import {
  CRATE_PATH,
  CRATES,
  GATE_LAMPS,
  KARVONSAROY,
  karvonsaroy,
  PLAN_TURN,
} from "@/lib/landmarks/backend";
import {
  colorAt,
  type Mesh,
  meshBounds,
  reachFromAxis,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import {
  alongPath,
  copiesOf,
  copyTransforms,
  meshAt,
  modelDrawCalls,
  modelTriangles,
  type MovingPart,
} from "@/lib/landmarks/model";
import { ISLAND_INNER_RADIUS } from "@/lib/landmarks/strata";
import { isLamp, landmarkTones } from "@/lib/landmarks/tones";
import { applyTransform, type Vec3, yawed } from "@/lib/landmarks/vec";

const scene = buildLandmark("backend", "scene");
const still = buildLandmark("backend", "still");
const tones = landmarkTones("backend");

const cratesOf = (model: typeof scene): MovingPart => {
  const part = model.parts.find(({ name }) => name === "crates");
  if (!part) throw new Error("The Karvonsaroy has no crates.");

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

// Where a crate's centre is at `seconds`, in the island's space.
const crateAt = (part: MovingPart, copy: number, seconds: number): Vec3 =>
  copyTransforms(part, copy, seconds).reduce<Vec3>(
    (point, transform) => applyTransform(point, transform),
    [0, 0, 0],
  );

// A point of the island back in the plan, where the gate looks along +z.
const inPlan = (point: Vec3): Vec3 => yawed(point, -PLAN_TURN);

describe.each(["wide", "tall"] as const)("the Karvonsaroy in the %s", (arrangement) => {
  const share = landmarkShare(arrangement);
  const index = arrangements[arrangement].slots.findIndex(({ id }) => id === "backend");

  it("costs the scene no more than its share of triangles and draw calls", () => {
    expect(modelTriangles(scene)).toBeLessThanOrEqual(share.triangles);
    expect(modelDrawCalls(scene)).toBeLessThanOrEqual(share.drawCalls);
  });

  it("costs the still no more than its share of faces", () => {
    expect(stillFacesPerIsland(arrangement)[index]).toBeLessThanOrEqual(share.stillFaces);
  });
});

describe("the Karvonsaroy", () => {
  it.each(["scene", "still"] as const)(
    "keeps its buildings on the island's top, nothing over the edge (%s)",
    (lod) => {
      const { body } = karvonsaroy(lod);

      expect(reachFromAxis(body)).toBeLessThanOrEqual(ISLAND_INNER_RADIUS);
      expect(meshBounds(body).min[1]).toBeGreaterThanOrEqual(0);
    },
  );

  it("raises the gate and the sardoba's dome well over the walls", () => {
    const { gate, niche, passage, height, sardoba, floor } = KARVONSAROY;

    expect(gate.top).toBeGreaterThan(height * 2);
    expect(sardoba.drum + sardoba.dome).toBeGreaterThan(height + 0.2);
    expect(meshBounds(scene.body).max[1]).toBeGreaterThan(0.85);
    // The niche holds the passage and stands under the tile band.
    expect(niche.half).toBeGreaterThan(passage.half);
    expect(niche.spring).toBeGreaterThan(passage.height);
    expect(floor + niche.spring + niche.rise).toBeLessThan(gate.top - 0.15);
  });

  it("is brick in the island's tokens, with turquoise tiles and a wood finial", () => {
    const { body } = karvonsaroy("scene");
    for (const colour of [tones.top, tones.topLight, tones.detail, tones.ganch, tones.wood]) {
      expect(hasColour(body, colour)).toBe(true);
    }
  });

  it("has one moving part in the scene, the crates, riding a closed loop in 20 s", () => {
    expect(scene.parts.map(({ name }) => name)).toEqual(["crates"]);
    const crates = cratesOf(scene);

    expect(crates.glow).toBeFalsy();
    expect(copiesOf(crates)).toHaveLength(CRATES.count);
    expect(crates.motion).toEqual({
      kind: "travel",
      path: CRATE_PATH,
      loopSeconds: CRATES.loopSeconds,
      closed: true,
    });
    for (let copy = 0; copy < CRATES.count; copy += 1) {
      const [a, b] = [crateAt(crates, copy, 3.1), crateAt(crates, copy, 3.1 + CRATES.loopSeconds)];
      for (let axis = 0; axis < 3; axis += 1) expect(b[axis]).toBeCloseTo(a[axis] ?? 0, 9);
    }
  });

  it("spaces the crates evenly along the road", () => {
    const crates = cratesOf(scene);
    const loop = [...CRATE_PATH, CRATE_PATH[0]];
    const shares = copiesOf(crates).map((_, copy) => {
      const at = crateAt(crates, copy, 0);
      // The share of the loop where this crate is, found by walking it finely.
      let best = 0;
      let nearest = Infinity;
      for (let step = 0; step < 2000; step += 1) {
        const point = alongPath(loop, step / 2000).at;
        const gap = Math.hypot(point[0] - at[0], point[2] - at[2]);
        if (gap < nearest) [best, nearest] = [step / 2000, gap];
      }

      return best;
    });
    shares.forEach((share, copy) => {
      expect(share).toBeCloseTo(copy / CRATES.count, 2);
    });
  });

  it("rides in through the gate, across the courtyard and out through the far gate", () => {
    const { centreX, passage, gate, farGate, floor } = KARVONSAROY;
    const [entry, exit] = [inPlan(CRATE_PATH[0]), inPlan(CRATE_PATH[1])];

    expect(entry[0]).toBeCloseTo(centreX);
    expect(exit[0]).toBeCloseTo(centreX);
    expect(entry[2]).toBeGreaterThan(gate.front);
    expect(exit[2]).toBeLessThan(farGate.front);
    for (const point of CRATE_PATH) expect(point[1]).toBeCloseTo(floor);
    // A crate fits the passage with room to spare.
    expect(CRATES.size).toBeLessThan(passage.half * 2 - 0.05);
    expect(CRATES.size).toBeLessThan(passage.height - 0.05);
  });

  it("keeps every crate on the island, off the walls, the towers and the sardoba", () => {
    const crates = cratesOf(scene);
    const { centreX, halfX, passage, gate, tower, sardoba } = KARVONSAROY;
    const half = (CRATES.size / 2) * Math.SQRT2;
    for (let tenth = 0; tenth < CRATES.loopSeconds * 10; tenth += 1) {
      const [x, , z] = inPlan(crateAt(crates, 0, tenth / 10));

      expect(Math.hypot(x, z) + half).toBeLessThan(ISLAND_INNER_RADIUS);
      // Within the building's reach, a crate is in the passage; elsewhere it is clear of it.
      if (Math.abs(z) <= gate.front + half) {
        const inPassage = Math.abs(x - centreX) + CRATES.size / 2 <= passage.half;
        const outside = Math.abs(x - centreX) - half > halfX + tower.radius;
        expect(inPassage || outside).toBe(true);
      }
      const [sx, sz] = sardoba.at;
      expect(Math.hypot(x - sx, z - sz)).toBeGreaterThan(sardoba.radius + 0.02 + half);
    }
  });

  it("leaves the crates out of the still and draws it with fewer triangles", () => {
    expect(still.parts).toEqual([]);
    expect(triangleCount(still.body)).toBeLessThan(triangleCount(scene.body));
  });

  it("shows the same forms in the still as in the scene, in the same place", () => {
    const [a, b] = [meshBounds(scene.body), meshBounds(meshAt(still, 0))];
    for (let axis = 0; axis < 3; axis += 1) {
      expect(b.min[axis]).toBeCloseTo(a.min[axis] ?? 0, 1);
      expect(b.max[axis]).toBeCloseTo(a.max[axis] ?? 0, 1);
    }
  });

  it("is built the same way every time", () => {
    expect(karvonsaroy("scene")).toEqual(karvonsaroy("scene"));
    expect(karvonsaroy("still")).toEqual(karvonsaroy("still"));
  });
});

describe("the gate's lamps", () => {
  // The centre of every lamp face, back in the plan.
  const lampCentres = (mesh: Mesh): Vec3[] => {
    const centres: Vec3[] = [];
    for (let face = 0; face < triangleCount(mesh); face += 1) {
      if (!isLamp(colorAt(mesh, face))) continue;
      const [a, b, c] = triangleAt(mesh, face);
      centres.push(
        inPlan([0, 1, 2].map((axis) => (a[axis] + b[axis] + c[axis]) / 3) as unknown as Vec3),
      );
    }

    return centres;
  };

  it("hang one either side of the passage, on the gate's face, in the scene", () => {
    const centres = lampCentres(scene.body);
    const { centreX, floor, passage } = KARVONSAROY;
    const { front } = KARVONSAROY.gate;

    expect(centres.length).toBeGreaterThan(0);
    for (const side of [-1, 1]) {
      expect(centres.some(([x]) => Math.sign(x - centreX) === side)).toBe(true);
    }
    for (const [x, y, z] of centres) {
      // Clear of the passage, so the crates ride between them.
      expect(Math.abs(x - centreX)).toBeGreaterThan(passage.half + CRATES.size / 2);
      expect(Math.abs(Math.abs(x - centreX) - GATE_LAMPS.x)).toBeLessThan(0.025);
      expect(y).toBeGreaterThan(floor + GATE_LAMPS.y);
      expect(y).toBeLessThan(floor + GATE_LAMPS.y + GATE_LAMPS.height);
      expect(z).toBeGreaterThan(front);
      expect(z).toBeLessThan(front + 0.012 + GATE_LAMPS.out + 0.025);
    }
  });

  it("are left out of the still, which has no room for them", () => {
    expect(lampCentres(still.body)).toEqual([]);
  });
});

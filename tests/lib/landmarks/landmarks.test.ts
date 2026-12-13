// The rules every landmark keeps, whichever builder makes it: sound geometry inside its island's
// space, parts the scene can animate, and the same numbers on the server and in the browser.
import { describe, expect, it } from "vitest";
import { bareIsland, buildLandmark } from "@/lib/landmarks";
import { shade } from "@/lib/landmarks/colour";
import {
  colorAt,
  isClosed,
  meshBounds,
  problemsOf,
  reachFromAxis,
  signedVolume,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { copiesOf, lampMask, meshAt, modelTriangles, trimMask } from "@/lib/landmarks/model";
import { ISLAND } from "@/lib/landmarks/strata";
import { GILT, isGilt, isLamp, LAMP, landmarkIds, landmarkTones } from "@/lib/landmarks/tones";

const levels = ["scene", "still"] as const;

describe.each(landmarkIds)("%s", (id) => {
  it.each(levels)("is sound geometry at the %s level of detail", (lod) => {
    const model = buildLandmark(id, lod);

    expect(model.id).toBe(id);
    expect(model.lod).toBe(lod);
    expect(problemsOf(model.body)).toEqual([]);
    expect(isClosed(model.body)).toBe(true);
    expect(signedVolume(model.body)).toBeGreaterThan(0);
    for (const part of model.parts) {
      expect(problemsOf(part.mesh), part.name).toEqual([]);
      expect(isClosed(part.mesh), part.name).toBe(true);
      expect(signedVolume(part.mesh), part.name).toBeGreaterThan(0);
    }
  });

  it.each(levels)("keeps to its island's space as it moves (%s)", (lod) => {
    const model = buildLandmark(id, lod);
    for (const seconds of [0, 0.7, 1.9, 3.3, 5.2, 11.1, 23.4]) {
      const mesh = meshAt(model, seconds);
      const { min, max } = meshBounds(mesh);

      expect(reachFromAxis(mesh)).toBeLessThanOrEqual(ISLAND.radius + 1e-9);
      expect(min[1]).toBeGreaterThanOrEqual(-ISLAND.depth - 1e-9);
      expect(max[1]).toBeLessThanOrEqual(ISLAND.height + 1e-9);
    }
  });

  it("names its moving parts once each, as the scene looks them up by name", () => {
    const names = buildLandmark(id, "scene").parts.map(({ name }) => name);

    expect(new Set(names).size).toBe(names.length);
  });

  it("gives its moving parts sane motions", () => {
    for (const part of buildLandmark(id, "scene").parts) {
      const { motion } = part;
      const period =
        motion.kind === "spin"
          ? motion.turnSeconds
          : motion.kind === "travel"
            ? motion.loopSeconds
            : motion.kind === "hop"
              ? motion.hopSeconds
              : motion.periodSeconds;

      expect(period, part.name).toBeGreaterThan(0);
      expect(copiesOf(part).length, part.name).toBeGreaterThan(0);
    }
  });

  it("draws no more in the still than in the scene", () => {
    const [scene, still] = [buildLandmark(id, "scene"), buildLandmark(id, "still")];

    expect(modelTriangles(still)).toBeLessThanOrEqual(modelTriangles(scene));
    expect(triangleCount(meshAt(still, 0))).toBeLessThanOrEqual(modelTriangles(scene));
  });

  it("is built the same way every time", () => {
    expect(bareIsland(id, "scene")).toEqual(bareIsland(id, "scene"));
    expect(buildLandmark(id, "scene")).toBe(buildLandmark(id, "scene"));
  });
});

// Every island's body carries gilt trim, which brightens when the pointer rests on the island's
// name: the workshop's is its brass, in the scene only. The lamps that never go out light the
// caravanserai's gate (in the scene only) and the workshop's window.
const lamps = { scene: ["backend", "game-dev"], still: ["game-dev"] } as const;

describe.each(landmarkIds)("the gilt trim and the lamps of %s", (id) => {
  it("marks every corner of a gilt face, and only those", () => {
    const { body } = buildLandmark(id, "scene");
    const mask = trimMask(body);

    expect(mask).toHaveLength(body.positions.length / 3);
    for (let face = 0; face < triangleCount(body); face += 1) {
      const trim = isGilt(colorAt(body, face)) ? 1 : 0;
      expect(mask.slice(face * 3, face * 3 + 3)).toEqual([trim, trim, trim]);
    }
    expect(mask.some((corner) => corner === 1)).toBe(true);
  });

  it.each(levels)("marks every corner of lamp glass, and only those (%s)", (lod) => {
    const { body, parts } = buildLandmark(id, lod);
    const mask = lampMask(body);

    expect(mask).toHaveLength(body.positions.length / 3);
    for (let face = 0; face < triangleCount(body); face += 1) {
      const lamp = isLamp(colorAt(body, face)) ? 1 : 0;
      expect(mask.slice(face * 3, face * 3 + 3)).toEqual([lamp, lamp, lamp]);
    }
    expect(mask.some((corner) => corner === 1)).toBe(
      (lamps[lod] as readonly string[]).includes(id),
    );
    // A lamp never moves: the lanterns that do are parts, lit by their motion.
    for (const part of parts) expect(lampMask(part.mesh), part.name).not.toContain(1);
  });

  it("tells the gilt and its shades from every other colour of the island", () => {
    const tones = landmarkTones(id);
    for (const amount of [-0.18, -0.16, -0.1, 0, 0.2]) {
      expect(isGilt(shade(GILT, amount))).toBe(true);
    }
    for (const name of ["top", "side", "rock", "topLight", "topShade", "sideLight"] as const) {
      expect(isGilt(tones[name]), name).toBe(false);
    }
    expect(isGilt(tones.ganch)).toBe(false);
    expect(isGilt(tones.niche)).toBe(false);
    // The lamp's glass is no shade of gilt, so a lamp never brightens on hover, and the gilt is
    // no lamp.
    expect(isGilt(LAMP)).toBe(false);
    expect(isLamp(GILT)).toBe(false);
    expect(isLamp(tones.detail)).toBe(false);
  });
});

describe("the islands", () => {
  it("each cut a root of their own", () => {
    const roots = new Set(landmarkIds.map((id) => bareIsland(id, "scene").body.positions.join()));

    expect(roots.size).toBe(landmarkIds.length);
  });
});

// The AI landmark, the Ulugʻbek observatory grove: its forms, the node tree and its pulse, and
// what it may cost.
import { describe, expect, it } from "vitest";
import { landmarkShare, stillFacesPerIsland } from "@/lib/hero/budget";
import { arrangements } from "@/lib/hero/layout";
import { buildLandmark } from "@/lib/landmarks";
import {
  arcPoint,
  courtyardOutline,
  CROWN_TOP,
  nodePositions,
  OBSERVATORY,
  observatory,
  PULSE,
  treeLinks,
} from "@/lib/landmarks/ai";
import {
  colorAt,
  meshBounds,
  reachFromAxis,
  triangleAt,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { copiesOf, glowAt, meshAt, modelDrawCalls, modelTriangles } from "@/lib/landmarks/model";
import { ISLAND, ISLAND_INNER_RADIUS } from "@/lib/landmarks/strata";
import { landmarkTones } from "@/lib/landmarks/tones";
import { applyTransform, type Vec3 } from "@/lib/landmarks/vec";

const scene = buildLandmark("ai", "scene");
const still = buildLandmark("ai", "still");
const tones = landmarkTones("ai");

const same = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-9;

describe.each(["wide", "tall"] as const)("the observatory in the %s", (arrangement) => {
  const share = landmarkShare(arrangement);
  const index = arrangements[arrangement].slots.findIndex(({ id }) => id === "ai");

  it("costs the scene no more than its share of triangles and draw calls", () => {
    expect(modelTriangles(scene)).toBeLessThanOrEqual(share.triangles);
    expect(modelDrawCalls(scene)).toBeLessThanOrEqual(share.drawCalls);
  });

  it("costs the still no more than its share of faces", () => {
    expect(stillFacesPerIsland(arrangement)[index]).toBeLessThanOrEqual(share.stillFaces);
  });
});

describe("the observatory", () => {
  it("keeps its courtyard, drum and grove on the island's top", () => {
    const { body } = observatory("scene");

    expect(reachFromAxis(body)).toBeLessThanOrEqual(ISLAND_INNER_RADIUS);
    expect(meshBounds(body).min[1]).toBeGreaterThanOrEqual(0);
  });

  it("raises the node tree out of the armillary rings, under the island's ceiling", () => {
    const layers = nodePositions();
    const { centre, rings } = OBSERVATORY.armillary;

    expect(layers.map((layer) => layer.length)).toEqual([3, 5, 3]);
    let previous = centre + Math.max(...rings);
    layers.forEach((layer, index) => {
      const { y, size } = OBSERVATORY.layers[index] ?? OBSERVATORY.layers[0];
      expect(y).toBeGreaterThan(previous);
      expect(y + size).toBeLessThan(ISLAND.height);
      for (const [x, , z] of layer) expect(Math.hypot(x, z)).toBeLessThan(ISLAND_INNER_RADIUS);
      previous = y;
    });
  });

  it("joins every node to the layer below it with wood rods", () => {
    const layers = nodePositions();
    const trunk: Vec3 = [0, OBSERVATORY.trunkTop, 0];
    for (const links of [1, 2]) {
      const rods = treeLinks(links);
      // The trunk reaches each node of the first layer; every later node, `links` of the layer
      // under it.
      expect(rods.length).toBe(3 + (5 + 3) * links);
      for (const [from, to] of rods) {
        const fromLayer = layers.findIndex((layer) => layer.some((node) => same(node, from)));
        const toLayer = layers.findIndex((layer) => layer.some((node) => same(node, to)));

        expect(toLayer).toBeGreaterThanOrEqual(0);
        if (fromLayer === -1) expect(same(from, trunk)).toBe(true);
        else expect(toLayer).toBe(fromLayer + 1);
      }
    }
  });

  it("lights the node tree layer by layer, once every 4 s, like a forward pass", () => {
    const names = scene.parts.map(({ name }) => name);
    expect(names).toEqual(["nodes-1", "nodes-2", "nodes-3"]);

    // The moment each layer is brightest within the period.
    const peaks = scene.parts.map((part) => {
      expect(part.glow).toBe(true);
      expect(part.motion).toMatchObject({ kind: "pulse", periodSeconds: PULSE.periodSeconds });
      let [best, at] = [-1, 0];
      for (let step = 0; step < 400; step += 1) {
        const seconds = (step / 400) * PULSE.periodSeconds;
        const glow = glowAt(part, 0, seconds);
        if (glow > best) [best, at] = [glow, seconds];
      }
      expect(best).toBeGreaterThan(0.99);

      return at;
    });
    expect(peaks[1]).toBeCloseTo((peaks[0] ?? 0) + PULSE.layerDelaySeconds, 1);
    expect(peaks[2]).toBeCloseTo((peaks[1] ?? 0) + PULSE.layerDelaySeconds, 1);
    // Every node of a layer glows together, and the tree is dark between pulses.
    for (const part of scene.parts) {
      const glows = copiesOf(part).map((_, copy) => glowAt(part, copy, 0.6));
      expect(new Set(glows).size).toBe(1);
    }
    expect(scene.parts.every((part) => glowAt(part, 0, 3.5) === 0)).toBe(true);
  });

  it("places the nodes where the rods end", () => {
    scene.parts.forEach((part, index) => {
      const centres = copiesOf(part).map((transform) => applyTransform([0, 0, 0], transform));

      expect(centres).toEqual(nodePositions()[index]);
    });
  });

  it("cuts the sextant's arc along the meridian, rising into the drum", () => {
    const shares = [0, 0.25, 0.5, 0.75, 1];
    const points = shares.map(arcPoint);
    for (let index = 1; index < points.length; index += 1) {
      const [before, after] = [points[index - 1], points[index]];
      expect(after.y).toBeGreaterThan(before.y);
      expect(after.z).toBeLessThan(before.z);
    }
    // It starts in the courtyard and ends inside the drum.
    expect(points[0].z).toBeLessThan(OBSERVATORY.parapet.radius - OBSERVATORY.parapet.width / 2);
    expect(points[4].z).toBeLessThan(OBSERVATORY.drum.radius * Math.cos(Math.PI / 16));
  });

  it("paints its forms in the island's tokens and its rings in wood", () => {
    const colours = new Set<string>();
    for (let face = 0; face < triangleCount(scene.body); face += 1) {
      colours.add(scene.body.colors.slice(face * 9, face * 9 + 3).join());
    }
    for (const colour of [tones.top, tones.side, tones.ganch, tones.wood]) {
      expect(colours.has(colour.join())).toBe(true);
    }
  });

  it.each(["scene", "still"] as const)(
    "stands everything on the courtyard inside its edge, the parapet too (%s)",
    (lod) => {
      const { body } = observatory(lod);
      const outline = courtyardOutline(lod);
      const floor = OBSERVATORY.courtyard.height;
      // Inside a convex outline, counter-clockwise: on the inner side of every edge.
      const inside = (x: number, z: number) =>
        outline.every(([ax, az], index) => {
          const [bx, bz] = outline[(index + 1) % outline.length] ?? [ax, az];

          return (bx - ax) * (z - az) - (bz - az) * (x - ax) >= -1e-9;
        });
      let standing = 0;
      for (let index = 0; index < body.positions.length; index += 3) {
        const [x, y, z] = body.positions.slice(index, index + 3) as [number, number, number];
        if (Math.abs(y - floor) > 1e-9) continue;
        standing += 1;
        expect(inside(x, z), `${x}, ${z}`).toBe(true);
      }
      // The parapet's underside alone has a corner of each side's two rings.
      const { parapet } = OBSERVATORY;
      expect(standing).toBeGreaterThan(outline.length * 2);
      expect(parapet.radius + parapet.width / 2).toBeLessThan(OBSERVATORY.courtyard.radius);
    },
  );

  it("paints the grove's crowns well apart from the ground they stand on", () => {
    const { body } = observatory("still");
    const ground = tones.top;
    const apart = (colour: readonly number[]) =>
      Math.hypot(...colour.map((channel, index) => channel - (ground[index] ?? 0)));
    let crowns = 0;
    for (let face = 0; face < triangleCount(body); face += 1) {
      const corners = triangleAt(body, face);
      const [x, y, z] = [0, 1, 2].map(
        (axis) => corners.reduce((sum, corner) => sum + corner[axis], 0) / 3,
      );
      // Past the courtyard and above the trunks: only the crowns are there.
      if (Math.hypot(x, z) < OBSERVATORY.courtyard.radius + 0.02 || y < 0.11) continue;
      crowns += 1;
      expect(apart(colorAt(body, face))).toBeGreaterThan(0.2);
    }
    expect(crowns).toBeGreaterThan(OBSERVATORY.trees.count * 4);
    expect(apart(CROWN_TOP)).toBeGreaterThan(0.2);
  });

  it("leaves the nodes out of the still, and keeps the rest of the tree", () => {
    expect(still.parts).toEqual([]);
    expect(modelDrawCalls(still)).toBe(1);
    expect(treeLinks(1).length).toBeLessThan(treeLinks(2).length);
    const [a, b] = [meshBounds(meshAt(scene, 0)), meshBounds(meshAt(still, 0))];
    // The still's crown is the top layer's rods, a node's radius under the scene's.
    expect(b.max[1]).toBeGreaterThan(a.max[1] - 0.1);
    expect(b.min[1]).toBeCloseTo(a.min[1]);
  });
});

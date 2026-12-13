// The hero's budgets, as the design document sets them (section 3): one canvas of at most 24,000
// triangles in at most 24 draw calls, and a still of at most 1,200 faces per arrangement.
import { describe, expect, it } from "vitest";
import {
  HERO_BUDGET,
  landmarkShare,
  sceneCost,
  stillFaceCount,
  stillFacesPerIsland,
  stillMeshes,
} from "@/lib/hero/budget";
import { heroEye } from "@/lib/hero/view";
import { arrangements, RETE_DROP, reteUnder } from "@/lib/hero/layout";
import { ISLAND } from "@/lib/landmarks/strata";
import {
  girihDisc,
  RETE,
  reteMesh,
  shadowDiscs,
  sharedSceneCost,
  stillSharedFaces,
} from "@/lib/hero/rete";
import { bareIsland, buildLandmark } from "@/lib/landmarks";
import { visibleFaces } from "@/lib/landmarks/faces";
import {
  isClosed,
  meshBounds,
  problemsOf,
  signedVolume,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { copiesOf, modelDrawCalls, modelTriangles } from "@/lib/landmarks/model";
import { landmarkIds } from "@/lib/landmarks/tones";
import { outlineArea, trianglesArea } from "@/tests/lib/landmarks/outline";

describe.each(["arc", "grid"] as const)("the %s", (arrangement) => {
  it("keeps the scene within 24,000 triangles and 24 draw calls", () => {
    const { triangles, drawCalls } = sceneCost(arrangement);

    expect(HERO_BUDGET).toEqual({ triangles: 24_000, drawCalls: 24, stillFaces: 1_200 });
    expect(triangles).toBeLessThanOrEqual(HERO_BUDGET.triangles);
    expect(drawCalls).toBeLessThanOrEqual(HERO_BUDGET.drawCalls);
  });

  it("keeps the still within 1,200 faces", () => {
    expect(stillFaceCount(arrangement)).toBeLessThanOrEqual(HERO_BUDGET.stillFaces);
  });

  it("adds up the scene from the four landmarks and the shared pieces", () => {
    const shared = sharedSceneCost(arrangement);
    const models = landmarkIds.map((id) => buildLandmark(id, "scene"));

    expect(sceneCost(arrangement)).toEqual({
      triangles: models.reduce((sum, model) => sum + modelTriangles(model), shared.triangles),
      drawCalls: models.reduce((sum, model) => sum + 1 + model.parts.length, shared.drawCalls),
    });
  });

  it.each(landmarkIds)("keeps the %s landmark within its share of every budget", (id) => {
    const share = landmarkShare(arrangement);
    const model = buildLandmark(id, "scene");
    const index = arrangements[arrangement].slots.findIndex((slot) => slot.id === id);

    expect(modelTriangles(model)).toBeLessThanOrEqual(share.triangles);
    expect(modelDrawCalls(model)).toBeLessThanOrEqual(share.drawCalls);
    expect(stillFacesPerIsland(arrangement)[index]).toBeLessThanOrEqual(share.stillFaces);
  });

  it("counts only the faces the camera sees, joined", () => {
    const eye = heroEye(arrangement);
    const meshes = stillMeshes(arrangement);
    const seen = meshes.reduce((sum, mesh) => sum + visibleFaces(mesh, eye).length, 0);
    const triangles = meshes.reduce((sum, mesh) => sum + triangleCount(mesh), 0);

    expect(stillFaceCount(arrangement)).toBe(seen + stillSharedFaces(arrangement));
    expect(seen).toBeLessThan(triangles / 2);
  });

  it("outlines every face of the still round exactly the triangles it was joined from", () => {
    const eye = heroEye(arrangement);
    for (const mesh of stillMeshes(arrangement)) {
      for (const face of visibleFaces(mesh, eye)) {
        const area = trianglesArea(mesh, face);

        expect(Math.abs(outlineArea(face) - area)).toBeLessThan(1e-9 + area * 1e-6);
      }
    }
  });

  it("puts every island of the still in its slot", () => {
    arrangements[arrangement].slots.forEach((slot, index) => {
      const mesh = stillMeshes(arrangement)[index];
      const bounds = meshBounds(mesh);

      // The root's tip hangs ISLAND.depth under the top, whatever stands on it.
      expect(bounds.min[1]).toBeCloseTo(slot.position[1] - ISLAND.depth);
      expect((bounds.min[0] + bounds.max[0]) / 2).toBeCloseTo(slot.position[0], 0);
    });
  });

  it("builds the same still every time", () => {
    expect(stillMeshes(arrangement)).toEqual(stillMeshes(arrangement));
  });

  it("pays for each rete, its girih disc and the shadow discs", () => {
    const { triangles, drawCalls } = sharedSceneCost(arrangement);
    const { retes } = arrangements[arrangement];

    expect(drawCalls).toBe(retes.length * 2 + 1);
    expect(triangles).toBe(
      retes.reduce(
        (sum, rete) => sum + triangleCount(reteMesh(rete.radius)) + RETE.discSegments,
        0,
      ) + 8,
    );
    expect(stillSharedFaces(arrangement)).toBe(retes.length * 4 + 4);
  });

  it("lays a shadow disc on the rete plane straight under each island", () => {
    const discs = shadowDiscs(arrangement);
    const { slots } = arrangements[arrangement];

    expect(discs.map(({ id }) => id)).toEqual(slots.map(({ id }) => id));
    slots.forEach((slot, index) => {
      const disc = discs[index];
      const rete = reteUnder(arrangement, slot);

      expect(disc.centre).toEqual([slot.position[0], rete.centre[1], slot.position[2]]);
      expect(disc.centre[1]).toBeCloseTo(slot.position[1] - ISLAND.depth - RETE_DROP);
      expect(disc.radius).toBeCloseTo(ISLAND.radius * RETE.shadow);
      expect(disc.opacity).toBeGreaterThan(0);
      expect(disc.opacity).toBeLessThan(1);
    });
  });
});

describe("girihDisc", () => {
  const disc = girihDisc(5);

  it("is one flat polygon facing up, inside the ring", () => {
    const { min, max } = meshBounds(disc);

    expect(problemsOf(disc)).toEqual([]);
    expect(triangleCount(disc)).toBe(RETE.discSegments);
    expect(max[1] - min[1]).toBe(0);
    expect(max[0]).toBeCloseTo(5 * RETE.disc);
    expect(max[0]).toBeLessThan(5 - RETE.inner.gap - RETE.inner.width / 2);
    expect(visibleFaces(disc, [0, 10, 0])).toHaveLength(1);
    expect(visibleFaces(disc, [0, -10, 0])).toHaveLength(0);
  });
});

describe("reteMesh", () => {
  const mesh = reteMesh(5);

  it("is a sound wood ring with its scale", () => {
    expect(problemsOf(mesh)).toEqual([]);
    expect(isClosed(mesh)).toBe(true);
    expect(signedVolume(mesh)).toBeGreaterThan(0);
    expect(triangleCount(mesh)).toBe(RETE.segments * 8 * 2 + RETE.ticks * 12);
  });

  it("lies flat round its centre, its ticks outside the band", () => {
    const { min, max } = meshBounds(mesh);

    expect(max[1] - min[1]).toBeCloseTo(RETE.band.height);
    expect(max[0]).toBeCloseTo(5 + RETE.band.width / 2 + 0.2, 5);
    expect(min[0]).toBeCloseTo(-max[0], 5);
  });
});

describe("the four landmarks", () => {
  it.each(landmarkIds)("stand the %s landmark on its island, in both levels of detail", (id) => {
    for (const lod of ["scene", "still"] as const) {
      const island = bareIsland(id, lod);
      const model = buildLandmark(id, lod);

      expect(triangleCount(model.body)).toBeGreaterThan(triangleCount(island.body) * 2);
      expect(meshBounds(model.body).max[1]).toBeGreaterThan(0.6);
    }
    expect(buildLandmark(id, "scene").parts.length).toBeGreaterThan(0);
  });

  it("each draw a share of the hero, none of them crowding out the others", () => {
    const triangles = landmarkIds.map((id) => modelTriangles(buildLandmark(id, "scene")));
    const total = triangles.reduce((sum, count) => sum + count, 0);
    for (const count of triangles) expect(count / total).toBeGreaterThan(0.15);
  });

  it("instance their repeated parts: one draw call for every copy of a part", () => {
    const parts = landmarkIds.flatMap((id) => buildLandmark(id, "scene").parts);
    const copies = parts.reduce((sum, part) => sum + copiesOf(part).length, 0);

    expect(copies).toBeGreaterThan(parts.length * 4);
  });
});

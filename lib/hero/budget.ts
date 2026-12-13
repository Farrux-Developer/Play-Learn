// What the hero may cost, as the design document counts it (section 3), and the counts
// themselves: the scene's triangles and draw calls, and the faces the still draws.
import { heroEye } from "@/lib/hero/view";
import { type Arrangement, arrangements } from "@/lib/hero/layout";
import { slotTransform } from "@/lib/hero/motion";
import { sharedSceneCost, stillSharedFaces } from "@/lib/hero/rete";
import { visibleFaces } from "@/lib/landmarks/faces";
import { buildLandmark } from "@/lib/landmarks";
import { type Mesh, placeMesh } from "@/lib/landmarks/mesh";
import { meshAt, modelDrawCalls, modelTriangles } from "@/lib/landmarks/model";

export const HERO_BUDGET = {
  // One canvas: each island's static geometry merged into one mesh, plus its moving parts, the
  // instanced shadow discs, and each rete with its girih disc.
  triangles: 24_000,
  drawCalls: 24,
  // Per arrangement, so the server's document stays small.
  stillFaces: 1_200,
} as const;

export function sceneCost(arrangement: Arrangement) {
  const shared = sharedSceneCost(arrangement);
  const models = arrangements[arrangement].slots.map(({ id }) => buildLandmark(id, "scene"));

  return {
    triangles: models.reduce((sum, model) => sum + modelTriangles(model), shared.triangles),
    drawCalls: models.reduce((sum, model) => sum + modelDrawCalls(model), shared.drawCalls),
  };
}

// Each island of the still, in its place and pose at rest, in the scene's space.
export function stillMeshes(arrangement: Arrangement): Mesh[] {
  return arrangements[arrangement].slots.map((slot) =>
    placeMesh(meshAt(buildLandmark(slot.id, "still"), 0), [slotTransform(slot, 0)]),
  );
}

// The faces the still draws of each island, in the order of the slots: what the camera sees of
// it, with the triangles of one plane and colour joined.
export function stillFacesPerIsland(arrangement: Arrangement): number[] {
  const eye = heroEye(arrangement);

  return stillMeshes(arrangement).map((mesh) => visibleFaces(mesh, eye).length);
}

// The faces the still draws for an arrangement: every island's, and the rete's few shapes.
export const stillFaceCount = (arrangement: Arrangement) =>
  stillFacesPerIsland(arrangement).reduce(
    (sum, faces) => sum + faces,
    stillSharedFaces(arrangement),
  );

// What one landmark, on its island, may cost: an even quarter of what the shared pieces leave of
// the hero's budget, so that no landmark takes another's room.
export function landmarkShare(arrangement: Arrangement) {
  const shared = sharedSceneCost(arrangement);
  const islands = arrangements[arrangement].slots.length;

  return {
    triangles: Math.floor((HERO_BUDGET.triangles - shared.triangles) / islands),
    drawCalls: Math.floor((HERO_BUDGET.drawCalls - shared.drawCalls) / islands),
    stillFaces: Math.floor((HERO_BUDGET.stillFaces - stillSharedFaces(arrangement)) / islands),
  };
}

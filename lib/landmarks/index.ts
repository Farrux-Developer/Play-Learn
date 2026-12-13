// The four landmarks of the hero, one per direction, each on its cut-away island. A landmark is
// built once per level of detail and kept: its geometry is the same on every call.
import { observatory } from "@/lib/landmarks/ai";
import { karvonsaroy } from "@/lib/landmarks/backend";
import { ustaxona } from "@/lib/landmarks/game-dev";
import { type Mesh, mergeMeshes } from "@/lib/landmarks/mesh";
import type { LandmarkModel, Lod, MovingPart } from "@/lib/landmarks/model";
import { islandBase } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkTones } from "@/lib/landmarks/tones";
import { firuzaDome } from "@/lib/landmarks/web";

// Cuts each island's root differently, and the same way on the server and in the browser.
const ISLAND_SEEDS: Record<LandmarkId, number> = {
  web: 11,
  ai: 23,
  backend: 37,
  "game-dev": 41,
};

type LandmarkBuilder = (lod: Lod) => LandmarkModel;

// The island alone, before its landmark stands on it.
export function bareIsland(id: LandmarkId, lod: Lod): LandmarkModel {
  return {
    id,
    lod,
    body: islandBase(landmarkTones(id), { lod, seed: ISLAND_SEEDS[id] }),
    parts: [],
  };
}

// A landmark stood on its island: the island's base and the landmark's still forms become one
// body; the moving parts stay apart.
function standOn(
  id: LandmarkId,
  lod: Lod,
  landmark: (lod: Lod) => { body: Mesh; parts: MovingPart[] },
): LandmarkModel {
  const island = bareIsland(id, lod);
  const { body, parts } = landmark(lod);

  return { ...island, body: mergeMeshes([island.body, body]), parts };
}

// Each direction's builder: the Firuza dome, the Ulugʻbek observatory grove, the Karvonsaroy,
// and the Usta ustaxonasi.
const builders: Record<LandmarkId, LandmarkBuilder> = {
  web: (lod) => standOn("web", lod, firuzaDome),
  ai: (lod) => standOn("ai", lod, observatory),
  backend: (lod) => standOn("backend", lod, karvonsaroy),
  "game-dev": (lod) => standOn("game-dev", lod, ustaxona),
};

const built = new Map<string, LandmarkModel>();

export function buildLandmark(id: LandmarkId, lod: Lod): LandmarkModel {
  const key = `${id}:${lod}`;
  const cached = built.get(key);
  if (cached) return cached;
  const model = builders[id](lod);
  built.set(key, model);

  return model;
}

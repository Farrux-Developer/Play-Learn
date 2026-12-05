// Loads one track's lessons when a game starts. Each track is its own download, so the game
// page holds no questions until the learner presses "Играть".

import type { Track } from "@/content/schema";

const loaders: Readonly<Record<string, () => Promise<Track>>> = {
  web: () => import("@/content/tracks/web").then((module) => module.webTrack),
  ai: () => import("@/content/tracks/ai").then((module) => module.aiTrack),
  backend: () => import("@/content/tracks/backend").then((module) => module.backendTrack),
  "game-dev": () => import("@/content/tracks/game-dev").then((module) => module.gameDevTrack),
};

export const loadableTracks = Object.keys(loaders);

export function loadTrack(slug: string): Promise<Track> {
  if (!Object.hasOwn(loaders, slug)) return Promise.reject(new Error(`No track "${slug}".`));

  return loaders[slug]();
}

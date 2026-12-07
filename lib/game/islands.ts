// The four islands of the game, one per track, in the order of the tracks. Each will have a game
// of its own; lib/games/islands.ts says which have one already. Plain data, so anything may
// import it.

export const islandOrder = ["web", "ai", "backend", "game-dev"] as const;

export type IslandSlug = (typeof islandOrder)[number];

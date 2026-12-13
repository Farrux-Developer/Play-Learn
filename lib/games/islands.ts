// The islands that have a game, and the addresses of their games. Plain data, so any page may
// import it; each game is a chunk of its own, loaded by its page.

export const gameIslands = ["web", "ai", "backend", "game-dev"] as const;

export type GameIsland = (typeof gameIslands)[number];

export function hasGame(island: string): island is GameIsland {
  return (gameIslands as readonly string[]).includes(island);
}

export function gamePath(island: GameIsland, stage?: number): string {
  return stage === undefined ? `/game/${island}` : `/game/${island}?stage=${String(stage)}`;
}

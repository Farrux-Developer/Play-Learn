import type { Messages } from "next-intl";
import type { GameIsland } from "@/lib/games/islands";

// Which messages reach the browser, and where. Server Components read every message on the
// server; Client Components get only what a provider hands them, and that travels with the page.
//
// The layout hands out what Client Components need on every page or on the light ones. The texts
// of the lesson page and of the game are most of all there is, so each of those pages adds its
// own (components/page-messages.tsx), and no other page carries them.
export const layoutNamespaces = [
  "Guide",
  "LocaleSwitcher",
  "RouteError",
  "Sync",
  "Theme",
  "Tour",
  "Tracks",
] as const satisfies readonly (keyof Messages)[];

export const auroraNamespaces = ["Aurora"] as const satisfies readonly (keyof Messages)[];

export const lessonNamespaces = [
  "Lesson",
  "Sandbox",
] as const satisfies readonly (keyof Messages)[];

// The level page adds the words of its player, those of the blocks board and the hints, which the
// games share (components/challenge/), and those of the lesson's editor, checks and sandbox, which
// its challenges reuse.
export const worldNamespaces = [
  "World",
  "Blocks",
  "Hints",
  "Lesson",
  "Sandbox",
] as const satisfies readonly (keyof Messages)[];

// An island's game: its host and HUD, the words of the parts every game shares (GameKit: the
// briefing, the checklist, the tile row, the girih star, the annotation), and what a game reuses
// of the hints, the lesson's checks and the sandbox's explanations of errors. Of Game, which holds
// the words of all four, a page brings its own game's part (gameMessages).
export const islandNamespaces = [
  "Game",
  "GameKit",
  "Hints",
  "Leaders",
  "Lesson",
  "Sandbox",
] as const satisfies readonly (keyof Messages)[];

// The hall of the 3D games.
export const hallNamespaces = ["Play", "Leaders"] as const satisfies readonly (keyof Messages)[];

// The 3D games' engine (components/play/game-shell.tsx). A game's page brings these in every
// language, so that the language changes while the game runs.
export const shellNamespaces = [
  "Play",
  "LocaleSwitcher",
] as const satisfies readonly (keyof Messages)[];

export function pickMessages<Key extends keyof Messages>(
  messages: Messages,
  namespaces: readonly Key[],
): Pick<Messages, Key> {
  return Object.fromEntries(
    namespaces.map((namespace) => [namespace, messages[namespace]]),
  ) as Pick<Messages, Key>;
}

// The part of Game that holds an island's own words. The four together are most of what a game's
// page would send, and no game reads another's.
const gameParts = {
  web: "city",
  ai: "forest",
  backend: "warehouse",
  "game-dev": "workshop",
} as const satisfies Record<GameIsland, keyof Messages["Game"]>;

// What the page of an island's game hands to the browser.
export function gameMessages(messages: Messages, island: GameIsland) {
  const part = gameParts[island];

  return {
    ...pickMessages(messages, islandNamespaces),
    Game: { [part]: messages.Game[part] },
  };
}

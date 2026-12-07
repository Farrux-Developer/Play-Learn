import type { Messages } from "next-intl";

// Which messages reach the browser, and where. Server Components read every message on the
// server; Client Components get only what a provider hands them, and that travels with the page.
//
// The layout hands out what Client Components need on every page or on the light ones. The texts
// of the lesson page and of the game are most of all there is, so each of those pages adds its
// own (components/page-messages.tsx), and no other page carries them.
export const layoutNamespaces = [
  "LocaleSwitcher",
  "Progress",
  "RouteError",
  "Sync",
  "Theme",
  "Tracks",
] as const satisfies readonly (keyof Messages)[];

export const lessonNamespaces = [
  "Lesson",
  "Sandbox",
] as const satisfies readonly (keyof Messages)[];

// The level page adds the words of its player, and those of the lesson's editor, checks and
// sandbox, which its challenges reuse.
export const worldNamespaces = [
  "World",
  "Lesson",
  "Sandbox",
] as const satisfies readonly (keyof Messages)[];

export const gameNamespaces = ["Game"] as const satisfies readonly (keyof Messages)[];

export function pickMessages<Key extends keyof Messages>(
  messages: Messages,
  namespaces: readonly Key[],
): Pick<Messages, Key> {
  return Object.fromEntries(
    namespaces.map((namespace) => [namespace, messages[namespace]]),
  ) as Pick<Messages, Key>;
}

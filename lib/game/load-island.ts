// Loads one island's challenges when a game starts (or a little before, when "Play" is hovered).
// Each island of each language is its own download, so the game page holds no challenges until
// the learner asks for them.

import type { Locale } from "next-intl";
import type { Island } from "@/content/island-schema";

type Loaders = Readonly<Record<string, () => Promise<Island>>>;

const uz: Loaders = {
  web: () => import("@/content/uz/islands/web").then((module) => module.webIsland),
  ai: () => import("@/content/uz/islands/ai").then((module) => module.aiIsland),
  backend: () => import("@/content/uz/islands/backend").then((module) => module.backendIsland),
  "game-dev": () => import("@/content/uz/islands/game-dev").then((module) => module.gameDevIsland),
};

const ru: Loaders = {
  web: () => import("@/content/ru/islands/web").then((module) => module.webIsland),
  ai: () => import("@/content/ru/islands/ai").then((module) => module.aiIsland),
  backend: () => import("@/content/ru/islands/backend").then((module) => module.backendIsland),
  "game-dev": () => import("@/content/ru/islands/game-dev").then((module) => module.gameDevIsland),
};

const en: Loaders = {
  web: () => import("@/content/en/islands/web").then((module) => module.webIsland),
  ai: () => import("@/content/en/islands/ai").then((module) => module.aiIsland),
  backend: () => import("@/content/en/islands/backend").then((module) => module.backendIsland),
  "game-dev": () => import("@/content/en/islands/game-dev").then((module) => module.gameDevIsland),
};

const loaders: Readonly<Record<Locale, Loaders>> = { uz, ru, en };

export function loadableIslands(locale: Locale): string[] {
  return Object.keys(loaders[locale]);
}

export function loadIsland(locale: Locale, slug: string): Promise<Island> {
  const ofLocale = loaders[locale];
  if (!Object.hasOwn(ofLocale, slug)) return Promise.reject(new Error(`No island "${slug}".`));

  return ofLocale[slug]();
}

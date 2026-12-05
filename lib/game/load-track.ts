// Loads one track's lessons when a game starts. Each track of each language is its own download,
// so the game page holds no questions until the learner presses "Play".

import type { Locale } from "next-intl";
import type { Track } from "@/content/schema";

type Loaders = Readonly<Record<string, () => Promise<Track>>>;

const ru: Loaders = {
  web: () => import("@/content/ru/web").then((module) => module.webTrack),
  ai: () => import("@/content/ru/ai").then((module) => module.aiTrack),
  backend: () => import("@/content/ru/backend").then((module) => module.backendTrack),
  "game-dev": () => import("@/content/ru/game-dev").then((module) => module.gameDevTrack),
};

// TEMPORARY, while the course is being translated: every language plays the Russian questions.
const loaders: Readonly<Record<Locale, Loaders>> = { uz: ru, ru, en: ru };

export function loadableTracks(locale: Locale): string[] {
  return Object.keys(loaders[locale]);
}

export function loadTrack(locale: Locale, slug: string): Promise<Track> {
  const ofLocale = loaders[locale];
  if (!Object.hasOwn(ofLocale, slug)) return Promise.reject(new Error(`No track "${slug}".`));

  return ofLocale[slug]();
}

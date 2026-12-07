// What each island looks like: the colours of its biome at night (by day the scene mixes them
// toward white, as it does the whole course) and the kind of props that grow on it. Plain data,
// with no Three.js, so the lobby may read the islands' order from it. The top, side and rock of
// each island are the shared tokens of lib/design-tokens.ts, which the lobby's carousel uses too.

import { islandColors } from "@/lib/design-tokens";

export type PropKind = "tree" | "crystal" | "monolith" | "cactus";

export type Biome = {
  // The top of a platform, its side, and the rock that hangs under it.
  grass: string;
  cliff: string;
  rock: string;
  // Props, and what glows on them.
  prop: string;
  glow: string;
  props: PropKind;
  // The hemisphere light: from the sky and from the ground, so shading takes the biome's colours.
  hemisphere: { sky: string; ground: string };
  // The colour of the blob shadows: a shade of the biome, never grey.
  shadow: string;
  // The fireflies.
  sparks: string;
};

// In the order of the tracks.
export const islandOrder = ["web", "ai", "backend", "game-dev"] as const;

export type IslandSlug = (typeof islandOrder)[number];

export const biomes: Readonly<Record<IslandSlug, Biome>> = {
  // A blue upland with pale round trees.
  web: {
    grass: islandColors.web.top,
    cliff: islandColors.web.side,
    rock: islandColors.web.rock,
    prop: "#e0f2fe",
    glow: "#a5f3fc",
    props: "tree",
    hemisphere: { sky: "#dbeafe", ground: islandColors.web.rock },
    shadow: islandColors.web.rock,
    sparks: "#93c5fd",
  },
  // A grove of glowing crystals.
  ai: {
    grass: islandColors.ai.top,
    cliff: islandColors.ai.side,
    rock: islandColors.ai.rock,
    prop: "#c084fc",
    glow: "#f0abfc",
    props: "crystal",
    hemisphere: { sky: "#e9d5ff", ground: islandColors.ai.rock },
    shadow: islandColors.ai.rock,
    sparks: "#f0abfc",
  },
  // An emerald plateau with blinking server monoliths.
  backend: {
    grass: islandColors.backend.top,
    cliff: islandColors.backend.side,
    rock: islandColors.backend.rock,
    prop: "#022c22",
    glow: "#5eead4",
    props: "monolith",
    hemisphere: { sky: "#d1fae5", ground: "#022c22" },
    shadow: "#022c22",
    sparks: "#6ee7b7",
  },
  // Amber dunes with cacti.
  "game-dev": {
    grass: islandColors["game-dev"].top,
    cliff: islandColors["game-dev"].side,
    rock: islandColors["game-dev"].rock,
    prop: "#65a30d",
    glow: "#fb7185",
    props: "cactus",
    hemisphere: { sky: "#fef3c7", ground: islandColors["game-dev"].rock },
    shadow: islandColors["game-dev"].rock,
    sparks: "#fde68a",
  },
};

function isIsland(slug: string): slug is IslandSlug {
  return (islandOrder as readonly string[]).includes(slug);
}

export function biomeOf(slug: string): Biome {
  return isIsland(slug) ? biomes[slug] : biomes.web;
}

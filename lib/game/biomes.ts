// What each island looks like: the colours of its biome at night (by day the scene mixes them
// toward white, as it does the whole course) and the kind of props that grow on it. Plain data,
// with no Three.js, so the lobby may read the islands' order from it.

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
  // A meadow with round trees.
  web: {
    grass: "#4ade80",
    cliff: "#a16207",
    rock: "#78716c",
    prop: "#16a34a",
    glow: "#fde047",
    props: "tree",
    hemisphere: { sky: "#bae6fd", ground: "#365314" },
    shadow: "#14532d",
    sparks: "#fde047",
  },
  // A grove of glowing crystals.
  ai: {
    grass: "#a78bfa",
    cliff: "#5b21b6",
    rock: "#3b0764",
    prop: "#c084fc",
    glow: "#f0abfc",
    props: "crystal",
    hemisphere: { sky: "#e9d5ff", ground: "#2e1065" },
    shadow: "#3b0764",
    sparks: "#f0abfc",
  },
  // A stone canyon with blinking server monoliths.
  backend: {
    grass: "#94a3b8",
    cliff: "#475569",
    rock: "#334155",
    prop: "#1e293b",
    glow: "#22d3ee",
    props: "monolith",
    hemisphere: { sky: "#cffafe", ground: "#1e293b" },
    shadow: "#0f172a",
    sparks: "#67e8f9",
  },
  // Sunset dunes with cacti.
  "game-dev": {
    grass: "#fdba74",
    cliff: "#c2410c",
    rock: "#7c2d12",
    prop: "#65a30d",
    glow: "#fb7185",
    props: "cactus",
    hemisphere: { sky: "#fed7aa", ground: "#7c2d12" },
    shadow: "#7c2d12",
    sparks: "#fda4af",
  },
};

export function isIsland(slug: string): slug is IslandSlug {
  return (islandOrder as readonly string[]).includes(slug);
}

export function biomeOf(slug: string): Biome {
  return isIsland(slug) ? biomes[slug] : biomes.web;
}

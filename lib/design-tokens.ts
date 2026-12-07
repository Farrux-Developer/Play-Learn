// The five palette colors, for code that cannot read CSS variables (the Three.js scenes).
// app/globals.css declares the same values; a test keeps the two in step.
export const palette = {
  primary: "#2563eb",
  secondary: "#7c3aed",
  success: "#10b981",
  warning: "#f59e0b",
  destructive: "#f43f5e",
} as const;

// The page background and text colors, for shading and tinting inside the scenes.
export const neutrals = {
  background: "#0c0c22",
  foreground: "#f3f4fc",
} as const;

// The sky behind the 3D scenes, at night and by day: the top, and the horizon the fog fades to.
// app/globals.css declares the same values as --sky-top and --sky-horizon in each theme.
export const sky = {
  night: { top: "#050914", horizon: "#16264f" },
  day: { top: "#bddcf7", horizon: "#ffdfc6" },
} as const;

// The four islands of the game: the top of an island, its side, and the rock under it. The same
// in both themes; app/globals.css declares them as --island-<slug>, -side and -rock, and a test
// keeps the two in step. The carousel's previews and pictures and the game's biomes use them.
export const islandColors = {
  web: { top: "#60a5fa", side: "#1e40af", rock: "#172554" },
  ai: { top: "#a78bfa", side: "#5b21b6", rock: "#2e1065" },
  backend: { top: "#34d399", side: "#047857", rock: "#064e3b" },
  "game-dev": { top: "#fbbf24", side: "#b45309", rock: "#78350f" },
} as const;

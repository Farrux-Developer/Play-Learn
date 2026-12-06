// The five palette colors, for code that cannot read CSS variables (the Three.js scenes).
// app/globals.css declares the same values; a test keeps the two in step.
export const palette = {
  primary: "#2563eb",
  secondary: "#7c3aed",
  success: "#10b981",
  warning: "#f59e0b",
  destructive: "#f43f5e",
} as const;

// The four directions' own colours (--web, --ai, --backend, --game of the night block): the
// islands and objects of the hero, which keep their colour in both themes.
export const directionPalette = {
  web: "#2563eb",
  ai: "#7c3aed",
  backend: "#10b981",
  game: "#f59e0b",
} as const;

// The page background and text colors, for shading and tinting inside the scenes.
export const neutrals = {
  background: "#0b1120",
  foreground: "#f1f5f9",
} as const;

// The sky behind the 3D scenes, at night and by day: the top, and the horizon the fog fades to.
// app/globals.css declares the same values as --sky-top and --sky-horizon in each theme.
export const sky = {
  night: { top: "#050914", horizon: "#16264f" },
  day: { top: "#bddcf7", horizon: "#ffdfc6" },
} as const;

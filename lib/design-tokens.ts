// The colours of app/globals.css, as hex, for code that cannot read CSS variables (the Three.js
// scenes and the pictures drawn from the same numbers). A test keeps these in step with the
// stylesheet (tests/lib/design-tokens.test.ts). The palette is Four Worlds':
// docs/superpowers/specs/2026-12-15-four-realms-design.md.

// The night's palette: the key (coral to amber where no world is chosen; this is its middle), the
// neutral second button as it looks on the page, the accent line, and the status colours leaf,
// honey and brick. A scene's materials keep these colours in both themes.
export const palette = {
  primary: "#ff9a50",
  secondary: "#222534",
  wood: "#ffb547",
  success: "#92cc93",
  warning: "#ebc573",
  destructive: "#f08f84",
} as const;

// The night's page, its glass card as it looks on the page, and its starlight text, for shading
// and tinting inside the scenes.
export const neutrals = {
  background: "#0a0d1c",
  foreground: "#f4f1ff",
  card: "#1c1f2d",
} as const;

// The sky behind the worlds' scenes, at night and by day: the top, and the horizon the fog fades
// to, which is the page's own background, so that far things melt into the page. app/globals.css
// declares the same values as --sky-top and --sky-horizon in each theme.
export const sky = {
  night: { top: "#151a38", horizon: "#0a0d1c" },
  day: { top: "#e4e7f4", horizon: "#eef0f8" },
} as const;

// The four worlds: the top of an island, its side, and the rock under it. The same in both
// themes; app/globals.css declares them as --island-<slug>, -side and -rock. Web is sky blue (the
// Sky Citadel), AI violet (the Neural Grove), Backend emerald (the Deep Forge), Game Dev coral
// (the Pixel Frontier). The landmarks, the hall's previews and pictures, and the games' islands
// are painted with them.
export const islandColors = {
  web: { top: "#5ab7ff", side: "#2f7fc4", rock: "#24405f" },
  ai: { top: "#a98bff", side: "#6f55cc", rock: "#33295c" },
  backend: { top: "#36d6a0", side: "#1e9a72", rock: "#1c3f36" },
  "game-dev": { top: "#ff6a4d", side: "#c2452e", rock: "#5a2a20" },
} as const;

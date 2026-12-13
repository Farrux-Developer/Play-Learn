// The colours of app/globals.css, as hex, for code that cannot read CSS variables (the Three.js
// scenes and the pictures drawn from the same numbers). The stylesheet writes oklch; a test keeps
// these in step with it (tests/lib/design-tokens.test.ts). The palette is the warm diorama's:
// docs/superpowers/specs/2026-12-13-diorama-design-system.md.

// The evening's palette: the clay key (cream), the neutral second button, wood (the one accent:
// trim, rings, keylines), and the status colours leaf, honey and brick. A scene's
// materials keep these colours in both themes.
export const palette = {
  primary: "#f2e6d2",
  secondary: "#372f28",
  wood: "#ddb183",
  success: "#92cc93",
  warning: "#ebc573",
  destructive: "#f08f84",
} as const;

// The night's page, its card and its bone text, for shading and tinting inside the scenes.
export const neutrals = {
  background: "#1d1915",
  foreground: "#f3ece0",
  card: "#27221d",
} as const;

// The sky behind the worlds' scenes, at night and by day: the top, and the horizon the fog fades
// to, which is the page's own background, so that far things melt into the page. app/globals.css
// declares the same values as --sky-top and --sky-horizon in each theme.
export const sky = {
  night: { top: "#130e0b", horizon: "#1d1915" },
  day: { top: "#ecdbc5", horizon: "#f7efe1" },
} as const;

// The four islands: the top of an island, its side, and the rock under it. The same in both
// themes; app/globals.css declares them as --island-<slug>, -side and -rock. Web is warm coral, AI
// deep teal, Backend amber, Game Dev moss. The hero's landmarks, the lobby's previews and
// pictures, and the games' islands are painted with them.
export const islandColors = {
  web: { top: "#e58870", side: "#ab5a4a", rock: "#5c372e" },
  ai: { top: "#2a7f88", side: "#155761", rock: "#12333a" },
  backend: { top: "#e8b458", side: "#b57b37", rock: "#674427" },
  "game-dev": { top: "#78945c", side: "#50693c", rock: "#313922" },
} as const;

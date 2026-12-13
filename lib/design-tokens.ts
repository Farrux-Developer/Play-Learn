// The colours of app/globals.css, as hex, for code that cannot read CSS variables (the Three.js
// scenes and the pictures drawn from the same numbers). The stylesheet writes oklch; a test keeps
// these in step with it (tests/lib/design-tokens.test.ts). The palette is Koshin's, the glazed
// tile: docs/superpowers/specs/2026-12-11-redesign-design.md, section 2.

// The night's palette: the glazed key (bone), the neutral second button, gilt (the one accent:
// trim, rings, keylines), and the status colours pistachio, citron and pomegranate. A scene's
// materials keep these colours in both themes.
export const palette = {
  primary: "#eee7d9",
  secondary: "#212938",
  gilt: "#dfc07f",
  success: "#76cf8a",
  warning: "#ecd065",
  destructive: "#ff7c8a",
} as const;

// The night's page, its card and its bone text, for shading and tinting inside the scenes.
export const neutrals = {
  background: "#0b121d",
  foreground: "#f3eee3",
  card: "#121926",
} as const;

// The sky behind the worlds' scenes, at night and by day: the top, and the horizon the fog fades
// to, which is the page's own background, so that far things melt into the page. app/globals.css
// declares the same values as --sky-top and --sky-horizon in each theme.
export const sky = {
  night: { top: "#030713", horizon: "#0b121d" },
  day: { top: "#d9e7f1", horizon: "#f9f5ec" },
} as const;

// The four islands: the top of an island, its side, and the rock under it. The same in both
// themes; app/globals.css declares them as --island-<slug>, -side and -rock. Web is Samarkand
// turquoise, AI lapis, Backend Bukhara terracotta, Game Dev marigold. The hero's landmarks, the
// lobby's previews and pictures, and the games' islands are painted with them.
export const islandColors = {
  web: { top: "#35b9c0", side: "#007081", rock: "#183d4c" },
  ai: { top: "#486dd1", side: "#263f92", rock: "#182448" },
  backend: { top: "#c66843", side: "#8a3e26", rock: "#4d271d" },
  "game-dev": { top: "#f5ae4b", side: "#b3621e", rock: "#6a391e" },
} as const;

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
  background: "#0b1120",
  foreground: "#f1f5f9",
} as const;

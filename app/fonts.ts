import { Inter, Unbounded } from "next/font/google";

// A third of the pages are in Russian, so Inter preloads its Cyrillic glyphs too. It does so on
// every page, the Uzbek and English ones as well: preloading per language is left for the
// performance stage (docs/superpowers/specs/2026-12-05-i18n-design.md, "Known limits").
// `display: "swap"` is next/font's default; it is written out to record the choice: text shows
// at once in a fallback font while the web font loads.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
// Headings. Unbounded's `latin` subset has the Uzbek ʻ (U+02BB) and ʼ (U+02BC) and its `cyrillic`
// subset Russian, so one font sets the headings of all three languages. It is one variable file
// per subset, every weight in it. next/font puts a local stand-in with Unbounded's metrics before
// it while it loads, so a heading keeps its size when the font arrives.
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
  display: "swap",
});

// The classes that define --font-inter and --font-unbounded; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${inter.variable} ${unbounded.variable}`;

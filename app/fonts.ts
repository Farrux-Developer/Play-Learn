import { Inter, Unbounded } from "next/font/google";

// A third of the pages are in Russian, so Inter preloads its Cyrillic glyphs too. It does so on
// every page, the Uzbek and English ones as well: preloading per language is left for the
// performance stage (docs/superpowers/specs/2026-12-05-i18n-design.md, "Known limits").
// `display: "swap"` is next/font's default; it is written out to record the choice: text shows
// at once in a fallback font while the web font loads. Inter keeps its whole weight axis: the text
// uses 400 to 700, and its tabular figures set the counts and the clocks ("03 / 16", "00:47").
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
// Unbounded sets the headings, at weight 500 and at nothing else, so its files are asked for that
// one weight rather than the whole weight axis. Its `latin` file has the Uzbek signs ʻ (U+02BB) and
// ʼ (U+02BC) and the curly quotes, and its `cyrillic` file the Russian letters: checked in the
// files that Google Fonts serves. Geologica, the Koshin redesign's first choice, lacks ʻ, so the
// headings stay in Unbounded (docs/superpowers/specs/2026-12-11-redesign-design.md, "Step 0:
// results"). A heading is set in one face in every language, and next/font's metric-matched
// stand-in only fills the moment before the face arrives, so the heading does not jump when it does.
const unbounded = Unbounded({
  weight: "500",
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
  display: "swap",
});

// The classes that define --font-inter and --font-unbounded; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${inter.variable} ${unbounded.variable}`;

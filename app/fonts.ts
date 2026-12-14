import { Inter, Unbounded } from "next/font/google";

// A third of the pages are in Russian, so Inter preloads its Cyrillic glyphs too. It does so on
// every page, the Uzbek and English ones as well: preloading per language is left for the
// performance stage (docs/superpowers/specs/2026-12-05-i18n-design.md, "Known limits").
// `display: "swap"` is next/font's default; it is written out to record the choice: text shows
// at once in a fallback font while the web font loads.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
// Unbounded, the display face of the headings. Its `latin` file has the Uzbek signs ʻ (U+02BB) and
// ʼ (U+02BC) and the curly quotes, and its `cyrillic` file the Russian letters: checked in the files
// that Google Fonts serves (docs/superpowers/specs/2026-12-07-soft-visual-language-design.md). So
// a heading is set in one face in every language, and next/font's metric-matched stand-in may stay:
// it only fills the moment before the face arrives, and keeps the heading from jumping when it does.
//
// One static weight, 600, the headings' own: its two files are 33 KB, where the variable font that
// holds every weight is 82 KB, and the fonts are preloaded on every page, ahead of its text. With
// them in place before the first paint no heading swaps and moves. A heading marked bold takes the
// nearest weight, the same 600 (with a face of 600 the browser does not thicken it either). Two
// weights would make Google serve the variable file again.
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  weight: "600",
  variable: "--font-unbounded",
  display: "swap",
});

// The classes that define --font-inter and --font-unbounded; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${inter.variable} ${unbounded.variable}`;

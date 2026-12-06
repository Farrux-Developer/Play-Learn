import { Inter, Space_Grotesk } from "next/font/google";

// A third of the pages are in Russian, so Inter preloads its Cyrillic glyphs too. It does so on
// every page, the Uzbek and English ones as well: preloading per language is left for the
// performance stage (docs/superpowers/specs/2026-12-05-i18n-design.md, "Known limits").
// `display: "swap"` is next/font's default; it is written out to record the choice: text shows
// at once in a fallback font while the web font loads.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
// Space Grotesk has no Cyrillic: in a heading those letters go to the next font in the list,
// which app/globals.css makes Inter. By default next/font puts a stand-in for Space Grotesk
// between the two, a local font (Arial) with adjusted metrics, and Arial has Cyrillic: wherever
// it is installed, every Russian heading was set in Arial. `adjustFontFallback: false` asks for
// no stand-in, but under Turbopack one is still written unless `fallback` is given as well.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  fallback: [],
  adjustFontFallback: false,
});

// The classes that define --font-inter and --font-space-grotesk; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${inter.variable} ${spaceGrotesk.variable}`;

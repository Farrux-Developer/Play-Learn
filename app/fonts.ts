import { Onest, Unbounded } from "next/font/google";

// Onest sets the text and the interface, with its whole weight axis; a third of the pages are in
// Russian, so it preloads its Cyrillic glyphs too. `display: "swap"` is next/font's default,
// written out to record the choice: text shows at once in a fallback font while the web font loads.
const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest", display: "swap" });
// Unbounded, wide and playful, sets the headings, from its variable weight axis. The `latin`
// files of both fonts hold the Uzbek signs ʻ (U+02BB) and ʼ (U+02BC), and their `cyrillic` files
// the Russian alphabet; those two are preloaded. The rest of each font (`latin-ext`, 85 KB for
// Onest alone, and `cyrillic-ext`, where the Cyrillic Uzbek U+049B, U+0493 and U+04B3 live) is
// declared but fetched only by a page that writes one of its letters, which the site's Latin
// Uzbek never does. Should a file fail, the system's face ends both stacks in app/globals.css.
// tests/e2e/home.spec.ts checks the signs on the page.
const unbounded = Unbounded({
  subsets: ["latin", "cyrillic"],
  variable: "--font-unbounded",
  display: "swap",
});

// The classes that define --font-onest and --font-unbounded; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${onest.variable} ${unbounded.variable}`;

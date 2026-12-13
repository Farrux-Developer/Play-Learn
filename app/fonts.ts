import { Comfortaa, Onest } from "next/font/google";

// Onest sets the text, with its whole weight axis; a third of the pages are in Russian, so it
// preloads its Cyrillic glyphs too. `display: "swap"` is next/font's default, written out to record
// the choice: text shows at once in a fallback font while the web font loads.
const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest", display: "swap" });
// Comfortaa, round as a moulded game piece, sets the headings, at weight 700 and at nothing else.
// The `latin` files of both fonts have the Uzbek signs ʻ (U+02BB) and ʼ (U+02BC), checked in the
// files' character maps, and Comfortaa draws them against their letters: Nunito, the first choice,
// set ʻ adrift ("yo ʻ q"), and Rubik lacks it.
const comfortaa = Comfortaa({
  weight: "700",
  subsets: ["latin", "cyrillic"],
  variable: "--font-comfortaa",
  display: "swap",
});

// The classes that define --font-onest and --font-comfortaa; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${onest.variable} ${comfortaa.variable}`;

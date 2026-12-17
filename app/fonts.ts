import { Onest, Unbounded } from "next/font/google";

// All three languages use Latin glyphs. Preload those subsets only. The unicode ranges
// emitted by next/font bring in Cyrillic on Russian pages and in multilingual lessons.
// Onest sets the interface and Unbounded the headings. Their Latin subsets include the
// Uzbek signs ʻ and ʼ, checked in tests/e2e/home.spec.ts.
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });
const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
});

// The classes that define --font-onest and --font-unbounded; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${onest.variable} ${unbounded.variable}`;

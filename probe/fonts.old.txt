import { Inter, Space_Grotesk } from "next/font/google";

// The app is in Russian, so Inter preloads its Cyrillic glyphs too.
// `display: "swap"` is next/font's default; it is written out to record the choice: text shows
// at once in a fallback font while the web font loads.
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

// The classes that define --font-inter and --font-space-grotesk; app/globals.css maps them to the
// `font-sans` and `font-heading` utilities. Both documents of the app take them: the root layout,
// and the page that replaces it when the layout itself fails.
export const fontVariables = `${inter.variable} ${spaceGrotesk.variable}`;

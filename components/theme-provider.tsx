"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

// next-themes puts its script first in <body>. The script runs before the page paints: it reads the
// saved theme (or takes the dark one, the site's own), and sets the class on <html>. The button
// stops every CSS transition for the switch itself (lib/theme/pause-transitions.ts), not the
// library, which would do it on every page load too.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="dark" enableSystem>
      {children}
    </NextThemesProvider>
  );
}

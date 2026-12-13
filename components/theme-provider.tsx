"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

// next-themes puts its script first in <body>. The script runs before the page paints: it reads the
// saved theme (or takes the light one, the site's own), and sets the class on <html>. Switching
// stops every CSS transition for an instant, so a page never shows half of one theme and half of
// the other.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

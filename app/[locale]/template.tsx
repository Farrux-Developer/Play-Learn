import type { ReactNode } from "react";
import { PageTransition } from "@/components/fx/page-transition";

// Mounted afresh whenever the part of the site changes (the home page, the reference, the worlds,
// the game: the first segment after the language), unlike the layout, so each part enters with a
// cross-fade. A move inside a part, such as from a track to its lesson, does not fade.
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}

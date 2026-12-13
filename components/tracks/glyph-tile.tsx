import type { ReactNode } from "react";
import { cardVariants } from "@/components/card";
import { cn } from "@/lib/utils";

// A direction's glyph set in a tile of its own: an inset of the page's colour, a hairline round it,
// and the glyph in the step of the direction's colour that reads in the theme (`text-dir-ink`).
// The colour is the `dir-*` element's around it. The tile is neutral, so nothing has to be read
// on the island's colour itself.
export function GlyphTile({
  className,
  children,
}: {
  // The size of the tile and of what it holds: `size-14 [&_svg]:size-7`.
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-tile border bg-background text-dir-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

// A station on a rail: the number of a module or a level, "01", on a tile with its direction's
// band across the top (the `dir-*` element around it names the direction). The number is
// foreground on the card, so it reads in both themes; the band is decoration.
export function StationTile({ number, className }: { number: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        cardVariants({ surface: "band", padding: "none" }),
        "flex shrink-0 items-center justify-center pt-1.5 font-heading tabular-nums",
        className,
      )}
    >
      {String(number).padStart(2, "0")}
    </span>
  );
}

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Text that arrives line by line: each line rises out of its own clip, one after another
// (`rise-line` in app/globals.css, which runs only for a visitor who has not asked for less
// motion). It is CSS alone, so the lines also appear without scripts. `index` is the first line's
// place in the order. The clip has room below for the descenders and above for the accents.
export function RiseLines({
  lines,
  index = 0,
  className,
}: {
  lines: readonly ReactNode[];
  index?: number;
  className?: string;
}) {
  return lines.map((line, place) => (
    <span key={place} className={cn("-my-1 block overflow-clip py-1", className)}>
      <span className="rise-line block" style={{ "--i": index + place } as CSSProperties}>
        {line}
      </span>
    </span>
  ));
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A light that runs along the edge of what it wraps: a conic gradient, larger than the box, turned
// by transform behind a 2 px gap round the content. Still under reduced motion, where it is a soft
// gradient edge.
export function BorderBeam({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn("relative isolate inline-flex overflow-hidden rounded-full p-0.5", className)}
    >
      <span
        aria-hidden="true"
        data-decoration
        className="beam absolute top-1/2 left-1/2 -z-10 aspect-square w-[200%] -translate-x-1/2 -translate-y-1/2 beam-gradient"
      />
      {children}
    </span>
  );
}

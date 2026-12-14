import type { ReactNode } from "react";
import { MarqueeCopy } from "@/components/fx/marquee-copy";
import { cn } from "@/lib/utils";

// An endless strip: the items twice in a row, the track moved by half its width, so the copy takes
// the original's place without a jump. The copy is made in the browser (`MarqueeCopy`), and the
// strip moves only once it is there (without scripts it stands still); the copy is hidden from
// screen readers and from Tab. The
// strip pauses while it is hovered or holds focus, and stands still under reduced motion, where it
// scrolls by hand instead: it is one stop for Tab, so the keyboard can scroll it too.
export function Marquee({
  children,
  label,
  className,
}: {
  // The items, each a list item.
  children: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        "marquee overflow-x-auto mask-x-from-90% mask-x-to-100% motion-safe:overflow-hidden",
        className,
      )}
    >
      <div className="marquee-track flex w-max gap-3">
        <ul className="flex shrink-0 gap-3">{children}</ul>
        <MarqueeCopy />
      </div>
    </div>
  );
}

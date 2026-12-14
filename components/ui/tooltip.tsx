"use client";

import { cn } from "cn";
import { useState, type ReactElement, type ReactNode } from "react";

const alignments = {
  start: "left-0",
  center: "left-1/2 -translate-x-1/2",
  end: "right-0",
};

// A small label that appears under its trigger on hover and on keyboard focus. The trigger keeps its
// own accessible name: a tooltip only repeats or adds a hint, so nothing depends on seeing it, and
// it is hidden from assistive technology.
//
// It is CSS, not a positioning library: every tooltip is in the header, on every page, and Base UI's
// tooltip with floating-ui was about 25 KB of script in every first load. Its side is fixed instead
// (`align` keeps it inside the screen). It is `display: none` until shown, so it never widens the
// page. It stays while the pointer moves onto it (the gap is its own padding) and Escape hides it
// until the pointer or the focus leaves (WCAG 1.4.13). It pops in (opacity and scale), at once
// under reduced motion.
function Tooltip({
  content,
  children,
  align = "center",
  className,
}: {
  content: ReactNode;
  // The element that shows the tooltip.
  children: ReactElement;
  align?: keyof typeof alignments;
  // Classes for the wrapper, which is the item its parent lays out (a flex order, a margin).
  className?: string;
}) {
  const [isDismissed, setDismissed] = useState(false);

  return (
    <span
      className={cn("group/tip relative inline-flex", className)}
      data-dismissed={isDismissed ? "" : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape") setDismissed(true);
      }}
      onPointerLeave={() => {
        setDismissed(false);
      }}
      onBlur={() => {
        setDismissed(false);
      }}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-full z-50 hidden pt-2",
          "group-hover/tip:block group-has-focus-visible/tip:block group-data-dismissed/tip:hidden!",
          alignments[align],
        )}
      >
        <span
          data-slot="tooltip"
          className="pop-in block w-max max-w-64 rounded-lg border bg-popover px-3 py-1.5 text-xs leading-5 text-popover-foreground shadow-lifted"
        >
          {content}
        </span>
      </span>
    </span>
  );
}

export { Tooltip };

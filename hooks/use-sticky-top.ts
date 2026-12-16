"use client";

import { type RefObject, useEffect } from "react";

// The header and a little air.
const HEADER = 80;
const AIR = 16;

// Keeps a sticky column whole: one that fits the window sticks under the header, and a taller one
// sticks by its bottom edge, so scrolling down shows all of it before it stays put. Sets `top` on
// the element itself; where the column is not sticky it has no effect.
export function useStickyTop(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const column = ref.current;
    if (!column) return;
    const place = () => {
      const top = Math.min(HEADER, window.innerHeight - column.offsetHeight - AIR);
      column.style.top = `${String(top)}px`;
    };
    // The observer calls once as it starts, after the browser's own layout: measuring here, in the
    // effect, would make the browser lay out the whole game twice.
    const observer = new ResizeObserver(place);
    observer.observe(column);
    window.addEventListener("resize", place);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [ref]);
}

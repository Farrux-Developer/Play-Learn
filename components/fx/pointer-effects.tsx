"use client";

import { useEffect } from "react";

// Loads the custom cursor and the magnetic keys (lib/pointer.ts) for a visitor with a mouse who
// has not asked for less motion, at their first movement: a phone downloads none of it.
export function PointerEffects() {
  useEffect(() => {
    const suits = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!suits.matches) return;
    let stop: (() => void) | undefined;
    let isGone = false;
    const load = () => {
      void import("@/lib/pointer").then(({ startPointerEffects }) => {
        if (!isGone) stop = startPointerEffects();
      });
    };
    window.addEventListener("pointermove", load, { once: true, passive: true });

    return () => {
      isGone = true;
      window.removeEventListener("pointermove", load);
      stop?.();
    };
  }, []);

  return null;
}

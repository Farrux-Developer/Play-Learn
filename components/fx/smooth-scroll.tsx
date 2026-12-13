"use client";

import { useEffect } from "react";
import { whenSceneMayStart } from "@/lib/scene-start";

// Eases the wheel on reading pages. Lenis is a lazy chunk that loads by the scene start rule, and
// not at all under reduced motion. Never mount it near a carousel, an editor or a game canvas.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let destroy: (() => void) | undefined;
    let isGone = false;
    const stopWaiting = whenSceneMayStart(window, () => {
      void import("lenis").then(({ default: Lenis }) => {
        if (isGone) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
        destroy = () => {
          lenis.destroy();
        };
      });
    });

    return () => {
      isGone = true;
      stopWaiting();
      destroy?.();
    };
  }, []);

  return null;
}

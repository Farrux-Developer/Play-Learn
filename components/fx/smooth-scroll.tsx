"use client";

import { useEffect } from "react";
import { whenSceneMayStart } from "@/lib/scene-start";

// Smooth scrolling for a reading page (the home page and the catalog), with Lenis. It loads by the
// rule that starts the 3D scenes (lib/scene-start.ts), so it costs the page's first load nothing,
// and never under reduced motion. Touch screens keep their own scrolling: Lenis smooths the wheel.
// Pages with the carousel, a code editor or a game canvas do not mount it.
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let destroy: (() => void) | undefined;
    let isGone = false;
    const stopWaiting = whenSceneMayStart(window, () => {
      void import("lenis").then(({ default: Lenis }) => {
        if (isGone) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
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

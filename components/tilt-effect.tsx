"use client";

import { useEffect } from "react";

// The most a surface turns toward the pointer, in degrees.
const MAX_TILT = 5;

// Tilts every `[data-tilt]` surface a little toward the mouse, as if it were held up to the light.
// One listener for the whole page, so a card needs no script of its own: it only sets two CSS
// variables, which app/globals.css turns into the transform. Touch screens and visitors who
// prefer less motion get none of it.
export function TiltEffect() {
  useEffect(() => {
    // Asked as one query, motion allowed and a mouse, so that this part of every page shares no
    // question with the pages themselves (tests/e2e/errors.spec.ts breaks one to fail a page).
    const allowed = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
    );
    let current: HTMLElement | null = null;

    const reset = () => {
      if (!current) return;
      current.style.removeProperty("--tilt-x");
      current.style.removeProperty("--tilt-y");
      current = null;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !allowed.matches) return;
      const target = event.target instanceof Element ? event.target.closest("[data-tilt]") : null;
      if (!(target instanceof HTMLElement)) {
        reset();
        return;
      }
      if (target !== current) reset();
      current = target;

      const box = target.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      target.style.setProperty("--tilt-x", `${(-y * MAX_TILT).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${(x * MAX_TILT).toFixed(2)}deg`);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);

    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", reset);
      reset();
    };
  }, []);

  return null;
}

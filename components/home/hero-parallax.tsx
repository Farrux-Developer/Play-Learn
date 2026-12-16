"use client";

import { useEffect, useRef } from "react";

// Lets the hero's backdrop and stage drift a little against each other with a fine pointer: it
// writes where the pointer is, from -1 to 1 across the hero, as `--px` and `--py` on the hero, and
// app/globals.css (`.home-hero`) turns them into a few pixels of `translate`. Nothing renders
// again, and nothing moves on a touch screen or for a visitor who asked for less motion.
export function HeroParallax() {
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = markerRef.current?.parentElement;
    if (!hero) return;
    const allowed = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!allowed.matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = hero.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * 2 - 1;
        const y = ((event.clientY - box.top) / box.height) * 2 - 1;
        hero.style.setProperty("--px", x.toFixed(3));
        hero.style.setProperty("--py", y.toFixed(3));
      });
    };
    hero.addEventListener("pointermove", move);

    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
    };
  }, []);

  return <span ref={markerRef} hidden />;
}

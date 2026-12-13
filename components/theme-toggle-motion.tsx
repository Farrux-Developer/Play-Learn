"use client";

import { LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { ThemeIcon } from "@/components/theme-icon";
import type { ThemeMode } from "@/lib/theme/mode";

// The animation features arrive after the page, in the chunk the hero shares.
const loadFeatures = () => import("@/components/hero/motion-features").then((mod) => mod.default);

// The icon of the theme button once the animation has loaded. It starts where CSS has the icon
// (no entrance), and moves `--theme-p` to the new end whenever the theme changes: the class of
// <html> flips at once, and this keeps the old value until the change has played. With reduced
// motion the change is made in no time.
export default function AnimatedThemeIcon({ mode }: { mode: ThemeMode | undefined }) {
  const reduce = useReducedMotion();

  return (
    <LazyMotion features={loadFeatures} strict>
      <m.span
        className="theme-toggle-icon"
        data-testid="theme-icon"
        initial={false}
        animate={mode === undefined ? undefined : { "--theme-p": mode === "dark" ? 1 : 0 }}
        // The astrolabe's curve, as everywhere else; the sun takes a little longer than a button
        // to become the moon.
        transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.2, 0, 0, 1] }}
      >
        <ThemeIcon />
      </m.span>
    </LazyMotion>
  );
}

"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

// Motion's animation features arrive after the page, in a chunk of their own.
const loadFeatures = () => import("@/components/hero/motion-features").then((mod) => mod.default);

// The root of every Motion animation: the features load lazily, and every animation under it
// follows the visitor's reduced-motion setting (`reducedMotion="user"`).
export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

"use client";

import { LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

// Motion's animation features arrive after the page, in the chunk the hero and the theme button
// share.
const loadFeatures = () => import("@/components/motion-features").then((mod) => mod.default);

const tags = { div: m.div, li: m.li, section: m.section } as const;

type RevealProps = {
  as?: keyof typeof tags;
  // Seconds after it comes into view, so that the items of a row follow one another.
  delay?: number;
  className?: string;
  children: ReactNode;
};

// Content that rises into place the first time it scrolls into view. Only for what is below the
// first screen: what is on it, the heading that is the page's largest paint above all, is there at
// once. Without scripts it never hides (app/globals.css, `[data-reveal]`), and for visitors who
// prefer less motion it only fades, in no time.
export function Reveal({ as = "div", delay = 0, className, children }: RevealProps) {
  const reduce = useReducedMotion();
  const Tag = tags[as];

  return (
    <LazyMotion features={loadFeatures} strict>
      <Tag
        data-reveal
        className={className}
        initial={{ opacity: 0, y: reduce ? 0 : 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -8% 0px" }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, delay, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {children}
      </Tag>
    </LazyMotion>
  );
}

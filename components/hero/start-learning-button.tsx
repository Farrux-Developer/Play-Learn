"use client";

import { ArrowRight } from "lucide-react";
import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// The animation features arrive after the page, in their own chunk.
const loadFeatures = () => import("@/components/motion-features").then((mod) => mod.default);

const MotionLink = m.create(Link);

// `children` is the button's text, which the server has in the page's language; `href` is where
// it leads, without a language.
export function StartLearningButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">
        {/* The entrance is a short pulse. Nothing starts hidden, so the button works before, and
            without, any animation. */}
        <m.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 0.6, delay: 0.5 }}>
          <MotionLink
            href={href}
            prefetch
            className={cn(
              buttonVariants({ size: "lg" }),
              // CSS transitions only for colors: Motion drives the transform.
              "h-12 gap-2 rounded-full px-7 text-base shadow-lg shadow-primary/30 transition-colors",
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.15 }}
          >
            {children}
            <ArrowRight aria-hidden="true" />
          </MotionLink>
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}

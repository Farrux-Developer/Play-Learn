"use client";

import { ArrowRight } from "lucide-react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { BorderBeam } from "@/components/fx/border-beam";
import { Magnetic } from "@/components/fx/magnetic";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const MotionLink = m.create(Link);

// The hero's call to action: a pill in the accent with a light running round its edge, drawn a
// little toward the pointer. `children` is the button's text, which the server has in the page's
// language. Nothing starts hidden, so the button works before, and without, any animation.
export function StartLearningButton({ children }: { children: ReactNode }) {
  return (
    <Magnetic strength={0.2}>
      <BorderBeam className="shadow-glow">
        <MotionLink
          href="/play"
          className={cn(
            buttonVariants({ size: "lg" }),
            "group h-12 gap-2 px-7 text-base shadow-none",
          )}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
        >
          {children}
          <ArrowRight aria-hidden="true" className="icon-nudge" />
        </MotionLink>
      </BorderBeam>
    </Magnetic>
  );
}

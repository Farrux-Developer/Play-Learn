"use client";

import { useMotionValue, useSpring } from "motion/react";
import * as m from "motion/react-m";
import { type PointerEvent, type ReactNode, useCallback } from "react";
import { useFinePointer } from "@/components/fx/use-fine-pointer";
import { MotionRoot } from "@/components/fx/motion";
import { cn } from "@/lib/utils";

const spring = { stiffness: 220, damping: 18, mass: 0.4 };

// Pulls what it wraps a little toward the pointer, and lets it spring back when the pointer
// leaves. Only with a mouse, and never under reduced motion.
export function Magnetic({
  children,
  strength = 0.25,
  className,
}: {
  children: ReactNode;
  // How far it follows: a share of the pointer's distance from the middle.
  strength?: number;
  className?: string;
}) {
  const isFine = useFinePointer();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  const follow = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - (box.left + box.width / 2)) * strength);
      y.set((event.clientY - (box.top + box.height / 2)) * strength);
    },
    [strength, x, y],
  );
  const release = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <MotionRoot>
      <m.div
        className={cn("inline-flex", className)}
        style={{ x, y }}
        onPointerMove={isFine ? follow : undefined}
        onPointerLeave={isFine ? release : undefined}
      >
        {children}
      </m.div>
    </MotionRoot>
  );
}

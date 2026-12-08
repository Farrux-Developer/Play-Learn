"use client";

import { useMotionValue, useSpring, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { type ComponentProps, type PointerEvent, useCallback } from "react";
import { MotionRoot } from "@/components/fx/motion";
import { useFinePointer } from "@/components/fx/use-fine-pointer";

const spring = { stiffness: 180, damping: 20, mass: 0.5 };
// The steepest the card leans, in degrees.
const MAX_TILT = 5;

// A list item that leans toward the pointer in 3D, as if it were a card held in the hand. Only with
// a mouse, and never under reduced motion; elsewhere it stands still.
export function TiltCard({ children, className, ...props }: ComponentProps<"li">) {
  const isFine = useFinePointer();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-MAX_TILT, MAX_TILT]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [MAX_TILT, -MAX_TILT]), spring);

  const lean = useCallback(
    (event: PointerEvent<HTMLLIElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      px.set((event.clientX - box.left) / box.width);
      py.set((event.clientY - box.top) / box.height);
    },
    [px, py],
  );
  const settle = useCallback(() => {
    px.set(0.5);
    py.set(0.5);
  }, [px, py]);

  // The same element whatever the pointer, so that the card (and the link in it) is not built
  // again when the browser finds out, after the first render, that there is a mouse.
  return (
    <MotionRoot>
      <m.li
        className={className}
        style={isFine ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
        onPointerMove={isFine ? lean : undefined}
        onPointerLeave={isFine ? settle : undefined}
        {...(props as ComponentProps<typeof m.li>)}
      >
        {children}
      </m.li>
    </MotionRoot>
  );
}

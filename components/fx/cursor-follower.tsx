"use client";

import { useEffect, useRef } from "react";
import { useFinePointer } from "@/components/fx/use-fine-pointer";

const INTERACTIVE =
  "a, button, [role='button'], [role='tab'], input, select, textarea, label, summary";

// A soft ring that trails the pointer on a desktop and swells over what can be clicked. The system
// cursor stays: the ring is only a halo. It moves by transform alone, once per frame, and rests
// when the pointer does; it is hidden from assistive technology and never takes a click.
export function CursorFollower() {
  const isFine = useFinePointer();
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!isFine || !ring) return;

    const target = { x: -100, y: -100 };
    const at = { x: -100, y: -100 };
    let scale = 1;
    let wanted = 1;
    let frame = 0;

    const draw = () => {
      at.x += (target.x - at.x) * 0.22;
      at.y += (target.y - at.y) * 0.22;
      scale += (wanted - scale) * 0.2;
      ring.style.transform = `translate3d(${String(at.x)}px, ${String(at.y)}px, 0) translate(-50%, -50%) scale(${String(scale)})`;
      const settled =
        Math.abs(target.x - at.x) < 0.1 &&
        Math.abs(target.y - at.y) < 0.1 &&
        Math.abs(wanted - scale) < 0.01;
      frame = settled ? 0 : requestAnimationFrame(draw);
    };
    const wake = () => {
      if (frame === 0) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      const element = event.target instanceof Element ? event.target : null;
      wanted = element?.closest(INTERACTIVE) ? 1.8 : 1;
      ring.style.opacity = "1";
      wake();
    };
    const hide = () => {
      ring.style.opacity = "0";
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [isFine]);

  if (!isFine) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      data-testid="cursor-follower"
      className="cursor-ring pointer-events-none fixed top-0 left-0 z-50 size-7 rounded-full opacity-0"
    />
  );
}

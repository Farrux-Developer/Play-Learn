"use client";

import { animate } from "motion";
import { useEffect, useRef, useState } from "react";

// A number that counts to its new value instead of jumping: from 0 the first time, then from where
// it was. Its box is as wide as the final text from the start, so nothing moves around it; a screen
// reader hears only the final text. Under reduced motion it jumps.
export function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format: (value: number) => string;
}) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controls = animate(from.current, value, {
      duration: isStill ? 0 : Math.min(1.4, 0.4 + Math.abs(value - from.current) / 2000),
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setShown(Math.round(latest));
      },
    });
    from.current = value;

    return () => {
      controls.stop();
    };
  }, [value]);

  return (
    <span className="inline-grid">
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {format(value)}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 tabular-nums">
        {format(shown)}
      </span>
    </span>
  );
}

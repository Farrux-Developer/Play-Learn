"use client";

import { animate } from "motion";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// A number that counts to its new value instead of jumping: from 0 the first time, then from where
// it was. The final text is in the page once, as real text, so a screen reader, a search or a test
// finds it as it is; while the count runs it holds its place unseen, and the counting figures are
// drawn over it from an attribute (`content: attr()`), which is not text of the page. Its box is as
// wide as the final text from the start, so nothing moves around it. Under reduced motion it jumps.
export function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format: (value: number) => string;
}) {
  // The figure on screen while counting; undefined when the count is over.
  const [shown, setShown] = useState<number | undefined>(undefined);
  const from = useRef(0);
  const isStill = useReducedMotion() === true;

  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (isStill || start === value) return;
    const controls = animate(start, value, {
      duration: Math.min(1.4, 0.4 + Math.abs(value - start) / 2000),
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setShown(Math.round(latest));
      },
      onComplete: () => {
        setShown(undefined);
      },
    });

    return () => {
      controls.stop();
      setShown(undefined);
    };
  }, [value, isStill]);

  const isCounting = shown !== undefined;

  return (
    <span className="inline-grid">
      <span
        className={isCounting ? "invisible col-start-1 row-start-1" : "col-start-1 row-start-1"}
      >
        {format(value)}
      </span>
      {isCounting && (
        <span
          aria-hidden="true"
          data-shown={format(shown)}
          className="col-start-1 row-start-1 tabular-nums before:content-[attr(data-shown)]"
        />
      )}
    </span>
  );
}

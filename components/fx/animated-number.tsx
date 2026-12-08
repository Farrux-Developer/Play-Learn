"use client";

import { useEffect, useRef, useState } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";

// The ease-out curve cubic-bezier(0.22, 1, 0.36, 1), close enough for a count: a quint ease-out.
function easeOut(t: number): number {
  return 1 - (1 - t) ** 5;
}

// A number that counts to its new value instead of jumping: from 0 the first time, then from where
// it was. The final text is in the page once, as real text, so a screen reader, a search or a test
// finds it as it is; while the count runs it holds its place unseen, and the counting figures are
// drawn over it from an attribute (`content: attr()`), which is not text of the page. Its box is as
// wide as the final text from the start, so nothing moves around it. Under reduced motion it jumps.
// It counts with requestAnimationFrame, not Motion: it sits in the header of every page, and
// Motion's animation engine was 37 KB of script on every first load. It asks whether motion is
// welcome (`no-preference`), which is false on the server, so the first render never counts.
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
  const isStill = !useMediaQuery("(prefers-reduced-motion: no-preference)");

  useEffect(() => {
    const start = from.current;
    from.current = value;
    if (isStill || start === value) return;
    const duration = Math.min(1400, 400 + Math.abs(value - start) / 2);
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - began) / duration);
      if (t === 1) {
        setShown(undefined);
        return;
      }
      setShown(Math.round(start + (value - start) * easeOut(t)));
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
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

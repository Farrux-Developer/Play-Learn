"use client";

import { useEffect, useRef, useState } from "react";
import type { ShiftClock } from "@/lib/games/warehouse/clock";
import type { Timeline } from "@/lib/games/warehouse/timeline";
import { endOf, paceOf } from "@/lib/games/warehouse/view";

export const speeds = [1, 2, 4] as const;
export type Speed = (typeof speeds)[number];

// How often the page itself follows the moment; the scene reads the clock in every frame.
const PAGE_EVERY_MS = 120;

// Plays a shift: moves the clock that the scene reads, and tells the page the moment a few times a
// second. Under reduced motion a shift does not play by itself: it opens at its end, and the
// learner may still scrub through it.
export function useShiftClock(timeline: Timeline | undefined, isStill: boolean) {
  const clock = useRef<ShiftClock>({ tick: 0 });
  const [tick, setTick] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(1);

  useEffect(() => {
    if (!isPlaying || !timeline) return;
    const end = endOf(timeline);
    const pace = paceOf(timeline) * speed;
    let last = performance.now();
    let told = last;
    let frame = requestAnimationFrame(function step(now) {
      // After a pause in a hidden tab the shift goes on from where it was.
      const next = Math.min(end, clock.current.tick + (Math.min(120, now - last) / 1000) * pace);
      last = now;
      clock.current.tick = next;
      if (next >= end) {
        setTick(next);
        setPlaying(false);

        return;
      }
      if (now - told > PAGE_EVERY_MS) {
        told = now;
        setTick(next);
      }
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isPlaying, timeline, speed]);

  const seek = (to: number) => {
    clock.current.tick = to;
    setTick(to);
  };

  return {
    clock,
    tick,
    isPlaying,
    speed,
    setSpeed,
    seek: (to: number) => {
      setPlaying(false);
      seek(to);
    },
    // A new shift, from its first moment.
    start: (next: Timeline) => {
      seek(isStill ? endOf(next) : 0);
      setPlaying(!isStill);
    },
    toggle: () => {
      if (!timeline) return;
      if (!isPlaying && clock.current.tick >= endOf(timeline)) seek(0);
      setPlaying(!isPlaying);
    },
    reset: () => {
      setPlaying(false);
      seek(0);
    },
  };
}

export type ShiftPlayerClock = ReturnType<typeof useShiftClock>;

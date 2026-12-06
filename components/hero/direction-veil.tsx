"use client";

import { ViewTransition } from "react";
import {
  directionStyles,
  tintedSurface,
  VEIL_TRANSITION,
} from "@/components/tracks/direction-style";
import type { DirectionId } from "@/lib/content";
import { cn } from "@/lib/utils";

export type VeilState = "rising" | "covering" | "clearing";

// The page in the direction's colour, over everything, while the hero flies to its island or back.
// It shares its name with the band at the top of the track page, so the browser morphs one into
// the other as the page changes (app/globals.css). Rising, it fades in late in the flight;
// clearing, it fades away as the camera flies back out. Rising starts 495 ms in, 0.45 of the flight
// (FLIGHT_SECONDS in lib/hero/flight.ts), and takes 550 ms, a little past the camera's arrival.
export function DirectionVeil({ id, state }: { id: DirectionId; state: VeilState }) {
  return (
    <ViewTransition name={VEIL_TRANSITION} share="veil-morph" default="none">
      <div
        aria-hidden="true"
        data-testid="direction-veil"
        data-direction={id}
        data-state={state}
        className={cn(
          tintedSurface,
          directionStyles[id].tint,
          "pointer-events-none fixed inset-0 z-50",
          state === "rising" &&
            "animate-[veil-in_550ms_ease-in_495ms_both] motion-reduce:animate-[veil-in_150ms_both]",
          state === "clearing" && "opacity-0 transition-opacity duration-500",
        )}
      />
    </ViewTransition>
  );
}

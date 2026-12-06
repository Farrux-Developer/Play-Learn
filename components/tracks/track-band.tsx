"use client";

import { useEffect, ViewTransition } from "react";
import {
  directionStyles,
  tintedSurface,
  VEIL_TRANSITION,
} from "@/components/tracks/direction-style";
import type { DirectionId } from "@/lib/content";
import { watchForReturn } from "@/lib/hero/return-trip";
import { cn } from "@/lib/utils";

// The band in the direction's colour behind the top of a track page. The hero's veil morphs into
// it when the hero flies here, and back out of it when the browser goes back to the home page,
// which this band tells (lib/hero/return-trip.ts) so that the hero can fly back out.
export function TrackBand({ id }: { id: DirectionId }) {
  useEffect(() => watchForReturn(id), [id]);

  return (
    <ViewTransition name={VEIL_TRANSITION} share="veil-morph" default="none">
      <div
        aria-hidden="true"
        data-testid="track-band"
        className={cn(
          tintedSurface,
          directionStyles[id].tint,
          "absolute inset-0 rounded-xl after:rounded-xl",
        )}
      />
    </ViewTransition>
  );
}

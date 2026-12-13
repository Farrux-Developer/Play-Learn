"use client";

import type { PointerEvent } from "react";
import { DirectionGlyph } from "@/components/direction-glyph";
import { frameClass, frameStyle, shownOn } from "@/components/hero/hero-frame";
import { directionLook } from "@/components/tracks/direction-look";
import type { Arrangement } from "@/lib/hero/layout";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";

// An island's name in its arrangement's frame. Every number is a share of the frame
// (lib/hero/view.ts, namePlaces): the centre of the name's column and how wide it may be, where
// the leader line meets the island's root, and where the name starts.
export type HeroName = {
  id: LandmarkId;
  name: string;
  // "01" to "04", in the order the islands stand.
  index: string;
  x: number;
  width: number;
  tip: number;
  top: number;
};

export type HeroNamesFrame = {
  // The frame's width over its height (frameAspect).
  aspect: number;
  names: readonly HeroName[];
};

const share = (value: number) => `${String(value * 100)}%`;

type HeroNamesProps = {
  arrangement: Arrangement;
  frame: HeroNamesFrame;
  // The island a mouse rests on, or null when it leaves.
  onHover: (id: LandmarkId | null) => void;
};

// The four names beneath their islands, as HTML: they arrive with the document, never move, and
// never shift the layout. A hairline leader rises from each to the root of its island at rest.
// Each name is a plain label, neither a link nor a stop of the keyboard: the hero has one button.
// A mouse resting on one quickens its island's turn and brightens its gilt trim, and the leader
// turns gilt. Each name sits on a plate of the page's own colour, so the rete and the shadows
// never pass under its letters.
export function HeroNames({ arrangement, frame, onHover }: HeroNamesProps) {
  const enter = (id: LandmarkId) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") onHover(id);
  };
  const leave = () => {
    onHover(null);
  };

  return (
    <div
      className={cn(frameClass, shownOn[arrangement], "pointer-events-none z-2")}
      style={frameStyle(frame.aspect)}
    >
      {frame.names.map(({ id, name, index, x, width, tip, top }) => (
        <div key={id} className="group/name contents">
          <span
            aria-hidden="true"
            className="absolute w-px -translate-x-1/2 bg-border group-hover/name:bg-gilt"
            style={{ left: share(x), top: share(tip), height: share(top - tip) }}
          />
          <p
            data-hero-name={id}
            className={cn("absolute flex -translate-x-1/2 justify-center", directionLook(id).dir)}
            style={{ left: share(x), top: share(top), width: share(width) }}
          >
            <span
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-sm bg-background px-1.5 py-1 sm:gap-2 sm:px-2"
              onPointerEnter={enter(id)}
              onPointerLeave={leave}
            >
              <span
                aria-hidden="true"
                className="hidden text-label text-muted-foreground tabular-nums sm:inline"
              >
                {index}
              </span>
              {/* A glazed tile in the island's colour, with its landmark in the island's side. */}
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-sm bg-dir shadow-glaze sm:size-6"
              >
                <DirectionGlyph direction={id} className="size-4 text-dir-deep sm:size-5" />
              </span>
              <span className="font-heading text-xs leading-tight font-medium sm:text-sm lg:text-base">
                {name}
              </span>
            </span>
          </p>
        </div>
      ))}
    </div>
  );
}

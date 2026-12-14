"use client";

import type { MouseEvent, Ref } from "react";
import { DirectionGlyph } from "@/components/direction-glyph";
import { frameClass, frameStyle, shownOn } from "@/components/hero/hero-frame";
import { directionLook } from "@/components/tracks/direction-look";
import { Link } from "@/i18n/navigation";
import type { Arrangement } from "@/lib/hero/layout";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";

// Where an arrangement's names stand at rest, in shares of its frame (lib/hero/view.ts,
// namePlaces), in the order of the islands.
export type HeroNamesFrame = {
  // The frame's width over its height (frameAspect).
  aspect: number;
  places: readonly { x: number; top: number }[];
};

// A direction as the hero offers it.
export type HeroDirection = {
  id: LandmarkId;
  // "Web development".
  name: string;
  // Its game's name, and what one does in it.
  game: string;
  text: string;
  href: string;
  // "Learn: Web development, the game Coder City".
  learnLabel: string;
};

const share = (value: number) => `${String(value * 100)}%`;

type HeroNamesProps = {
  arrangement: Arrangement;
  frame: HeroNamesFrame;
  directions: readonly HeroDirection[];
  // The island a visitor has chosen, whose name alone shows then.
  chosen: LandmarkId | null;
  onChoose: (id: LandmarkId, event: MouseEvent<HTMLAnchorElement>) => void;
  // The island a mouse rests on, or null when it leaves.
  onHover: (id: LandmarkId | null) => void;
  // The name that has the keyboard's focus, or null.
  onFocus: (id: LandmarkId | null) => void;
  // The frame, whose names the scene moves with their islands.
  ref: Ref<HTMLUListElement>;
};

// The four names under their islands, as links to their games: they arrive with the document, so
// without scripts a name opens its game. With scripts a press chooses the island instead, and once
// the carousel turns, each name travels with its island. A name sits on a plate of the page's own
// colour, so nothing passes under its letters.
export function HeroNames({
  arrangement,
  frame,
  directions,
  chosen,
  onChoose,
  onHover,
  onFocus,
  ref,
}: HeroNamesProps) {
  return (
    <ul
      ref={ref}
      data-hero-frame={arrangement}
      className={cn(frameClass, shownOn[arrangement], "pointer-events-none z-2")}
      style={frameStyle(frame.aspect)}
    >
      {directions.map(({ id, name, href }, index) => (
        <li
          key={id}
          data-hero-name={id}
          className={cn(
            "absolute -translate-x-1/2",
            directionLook(id).dir,
            chosen !== null && chosen !== id && "invisible",
          )}
          style={{ left: share(frame.places[index].x), top: share(frame.places[index].top) }}
        >
          <Link
            href={href}
            onClick={(event) => {
              onChoose(id, event);
            }}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") onHover(id);
            }}
            onPointerLeave={() => {
              onHover(null);
            }}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) onFocus(id);
            }}
            onBlur={() => {
              onFocus(null);
            }}
            draggable={false}
            className="pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-tile border bg-background px-2 py-1 shadow-clay select-none hover:border-dir-ink sm:gap-2 sm:px-3"
          >
            <span
              aria-hidden="true"
              className="grid size-6 shrink-0 place-items-center rounded-sm bg-dir sm:size-7"
            >
              <DirectionGlyph direction={id} className="size-5 text-dir-deep" />
            </span>
            <span className="font-heading text-xs leading-tight font-medium whitespace-nowrap sm:text-sm lg:text-base">
              {name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

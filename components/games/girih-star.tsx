"use client";

import { useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import { Khatam } from "@/components/khatam";
import { directionLook } from "@/components/tracks/direction-look";
import type { IslandSlug } from "@/lib/game/islands";
import { cn } from "@/lib/utils";

// An island's girih star (docs/superpowers/specs/2026-12-11-redesign-design.md, section 8): its rim
// has one segment, a kite of the star, per mission but the boss, laid in the island's colour once
// the mission is done; beating the boss draws the khatam at its centre. A segment won while the
// star is on screen appears (`.star-segment`); when the boss falls, the whole star closes, its
// segments one after another, 60 ms apart, and the khatam last. Under reduced motion they simply
// are there.

// The star on a box of 100 units around its centre.
const TIP = 47;
const VALLEY = 31;
const INNER = 21;
// Each kite drawn a little smaller about its own middle, so that a joint shows between them.
const SET = 0.86;

const round = (value: number) => Number(value.toFixed(2));

type Corner = { x: number; y: number };

function corner(degrees: number, radius: number): Corner {
  const angle = ((degrees - 90) * Math.PI) / 180;

  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

// The kites of a star of `count` points, clockwise from the top: valley, tip, valley, inner point.
function kites(count: number): string[] {
  const step = 360 / count;

  return Array.from({ length: count }, (_, index) => {
    const from = index * step;
    const corners = [
      corner(from, VALLEY),
      corner(from + step / 2, TIP),
      corner(from + step, VALLEY),
      corner(from + step / 2, INNER),
    ];
    const middle = {
      x: corners.reduce((sum, { x }) => sum + x, 0) / corners.length,
      y: corners.reduce((sum, { y }) => sum + y, 0) / corners.length,
    };

    return `M${corners
      .map(({ x, y }) =>
        [middle.x + (x - middle.x) * SET, middle.y + (y - middle.y) * SET].map(round).join(" "),
      )
      .join("L")}Z`;
  });
}

// The empty seat of the khatam: an octagon inside the rim.
const seat = `M${Array.from({ length: 8 }, (_, index) => {
  const { x, y } = corner(22.5 + index * 45, INNER * 0.72);

  return `${String(round(x))} ${String(round(y))}`;
}).join("L")}Z`;

const delay = (index: number) => ({ "--i": index }) as CSSProperties;

export function GirihStar({
  island,
  done,
  crowned,
  className,
}: {
  island: IslandSlug;
  // One entry per mission but the boss, in order; undefined until this browser's store is read.
  done: readonly boolean[] | undefined;
  // Whether the boss is beaten.
  crowned: boolean;
  className?: string;
}) {
  const t = useTranslations("GameKit");
  const count = done?.length ?? 0;
  // What was laid when the records were first read: only what is won later appears.
  const [before, setBefore] = useState<{ laid: readonly boolean[]; crowned: boolean }>();
  if (before === undefined && done !== undefined) setBefore({ laid: done, crowned });

  const laid = done?.filter(Boolean).length ?? 0;
  const isClosing = before !== undefined && !before.crowned && crowned;
  const label = crowned ? t("starClosed") : t("star", { done: laid, total: count });

  return (
    <svg
      viewBox="-50 -50 100 100"
      role="img"
      aria-label={label}
      data-laid={laid}
      data-crowned={crowned}
      className={cn("size-24 shrink-0", directionLook(island).dir, className)}
    >
      {/* Remounted when the star closes, so that every segment appears again in turn. */}
      <g key={isClosing ? "closing" : "open"}>
        {(count === 0 ? [] : kites(count)).map((d, index) => {
          const isLaid = done?.at(index) === true;
          const isNew = before !== undefined && before.laid.at(index) !== true;
          return (
            <path
              key={index}
              d={d}
              vectorEffect="non-scaling-stroke"
              strokeWidth={1}
              strokeLinejoin="miter"
              data-laid={isLaid}
              className={cn(
                isLaid ? "fill-dir stroke-dir-ink" : "fill-none stroke-muted-foreground",
                isLaid && (isClosing || isNew) && "star-segment",
              )}
              style={isClosing ? delay(index) : undefined}
            />
          );
        })}
        {crowned ? (
          <Khatam
            variant="solid"
            x={-INNER * 0.8}
            y={-INNER * 0.8}
            width={INNER * 1.6}
            height={INNER * 1.6}
            className={cn("text-gilt", isClosing && "star-segment")}
            style={isClosing ? delay(count) : undefined}
          />
        ) : (
          <path
            d={seat}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1}
            className="fill-none stroke-muted-foreground"
          />
        )}
      </g>
    </svg>
  );
}

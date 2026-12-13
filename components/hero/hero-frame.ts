import type { CSSProperties } from "react";
import type { Arrangement } from "@/lib/hero/layout";

// The hero's stage is a size container. Each arrangement has a frame of a fixed shape (frameAspect,
// lib/hero/view.ts) that holds its four islands and their names; the frame stands whole and
// centred in the stage, as SVG's "xMidYMid meet" would place it and as `frameIn` and `heroCamera`
// expect, so the still, the names and the scene agree at every shape without a script.
export const frameClass =
  "absolute inset-0 m-auto h-[min(100cqh,100cqw/var(--frame))] w-[min(100cqw,100cqh*var(--frame))]";

// The frame's shape, for `frameClass`: its width over its height.
export const frameStyle = (aspect: number) => ({ "--frame": aspect }) as CSSProperties;

// Which arrangement's layer shows: the tall one's under TALL_QUERY, `(max-aspect-ratio: 4/3)`
// (lib/hero/layout.ts), the wide one's otherwise. The scene asks the same question, so the two never
// disagree. Written out whole, so that Tailwind finds the classes; a unit test holds them to
// TALL_QUERY.
export const shownOn: Record<Arrangement, string> = {
  wide: "[@media(max-aspect-ratio:4/3)]:hidden",
  tall: "hidden [@media(max-aspect-ratio:4/3)]:block",
};

export const arrangementList: readonly Arrangement[] = ["wide", "tall"];

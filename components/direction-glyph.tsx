import type { ReactNode, SVGProps } from "react";
import type { IslandSlug } from "@/lib/game/islands";

// The four directions' glyphs, each the landmark of its island drawn as a line icon on a 24 unit
// box, in the stroke of the icons beside them (1.5, square caps). Every straight line runs at 0°,
// 45° or 90°, the angles of the khatam's grid. They are decorative: the direction's name is always
// written next to one.

const glyphs: Record<IslandSlug, ReactNode> = {
  // Web: a ribbed dome, Samarkand's turquoise, on its drum.
  web: (
    <>
      <path d="M8 16L6 14V12L12 6L18 12V14L16 16Z" />
      <path d="M9 9V16M12 6V16M15 9V16" />
      <path d="M12 6V3M8 16V21M16 16V21M5 21H19" />
    </>
  ),
  // AI: two armillary bands round an axis on its stand, and above them the axis branches into a
  // tree of three nodes, which grows into Neuro-Forest. Nothing runs from the bands' centre to
  // their rim, so it cannot read as a ring with spokes.
  ai: (
    <>
      <ellipse cx="12" cy="15" rx="7" ry="2.5" />
      <ellipse cx="12" cy="15" rx="7" ry="2.5" transform="rotate(-30 12 15)" />
      <path d="M12 21V4.5M12 9L7.5 4.5M12 9L16.5 4.5M9 21H15" />
      <g fill="currentColor" stroke="none">
        <circle cx="12" cy="2.75" r="1.75" />
        <circle cx="7.5" cy="4.5" r="1.75" />
        <circle cx="16.5" cy="4.5" r="1.75" />
      </g>
    </>
  ),
  // Backend: a caravanserai's gate, its frieze over a pointed arch.
  backend: (
    <>
      <path d="M5 21V4H19V21M5 7H19M3 21H21" />
      <path d="M9 21V14L12 11L15 14V21" />
    </>
  ),
  // Game Dev: a charxpalak, the water wheel that turns once for every bucket, as a game's loop
  // turns once a frame.
  "game-dev": (
    <>
      <path d="M9.1 4H14.9L19 8.1V13.9L14.9 18H9.1L5 13.9V8.1Z" />
      <path d="M12 4V18M5 11H19" />
      <path d="M12 9L14 11L12 13L10 11Z" />
      <path d="M2 21H22" />
    </>
  ),
};

type DirectionGlyphProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  direction: IslandSlug;
};

export function DirectionGlyph({ direction, ...props }: DirectionGlyphProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      data-direction-glyph={direction}
      {...props}
      aria-hidden="true"
      focusable="false"
    >
      {glyphs[direction]}
    </svg>
  );
}

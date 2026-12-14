import type { CSSProperties } from "react";
import type { LandmarkStill } from "@/lib/hero/illustration";
import { cn } from "@/lib/utils";

// One island as the hero draws it on the server (lib/hero/illustration.ts, buildLandmarkStills):
// the landmark itself, the same model and pose as its 3D preview, so the scene fades in over it
// without a jump. It holds both themes as the hero's still does: each shape has the night's colour
// as its attributes and the day's in `--d` (app/globals.css, `.hero-faces`). Decoration: the card
// round it says what it is.
export function LandmarkPicture({
  still,
  className,
}: {
  still: LandmarkStill;
  className?: string;
}) {
  const [x, y, width, height] = still.viewBox;

  return (
    <svg
      viewBox={`${String(x)} ${String(y)} ${String(width)} ${String(height)}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
      className={cn("size-full", className)}
    >
      {/* A hairline in each face's own colour closes the seams between neighbouring faces. */}
      <g className="hero-faces" strokeWidth="0.6" strokeLinejoin="round">
        {still.paths.map(({ d, fill, day }, index) => (
          <path
            key={index}
            d={d}
            fill={fill}
            stroke={fill}
            style={{ "--d": day } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  );
}

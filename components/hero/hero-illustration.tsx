import type { CSSProperties } from "react";
import { arrangementList, frameClass, frameStyle, shownOn } from "@/components/hero/hero-frame";
import {
  type Illustration,
  SHADOW_STOPS,
  STILL_DISC,
  type StillArrangement,
} from "@/lib/hero/illustration";
import { SHADOW_INK } from "@/lib/hero/rete";
import { frameAspect } from "@/lib/hero/view";
import { cn } from "@/lib/utils";

// The day's colour of a shape, which app/globals.css puts in place of its night colour (its
// attributes) when the page is not dark: `.hero-faces > *`.
const dayOf = (day: string) => ({ "--d": day }) as CSSProperties;

type Paint = { d: string; fill: string; day: string };

function Shape({ paint: { d, fill, day } }: { paint: Paint }) {
  return <path d={d} fill={fill} stroke={fill} style={dayOf(day)} />;
}

// One arrangement's still, drawn in its frame: per rete, far to near, the faint girih disc, the
// soft shadows, the gilt band, its inner ring and its scale, then the islands standing on it.
function Still({ still }: { still: StillArrangement }) {
  const { arrangement, width, height, retes } = still;
  // Each picture keeps its own gradients: one that is not displayed cannot lend them to the other.
  const shadow = (theme: keyof typeof SHADOW_INK) => `hero-${arrangement}-shadow-${theme}`;

  return (
    <svg
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      preserveAspectRatio="xMidYMid meet"
      // The rete may reach past the frame; the stage, the scene's own box, cuts it where the scene
      // does.
      className={cn(frameClass, shownOn[arrangement], "overflow-visible")}
      style={frameStyle(frameAspect(arrangement))}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {(["night", "day"] as const).map((theme) => (
          <radialGradient key={theme} id={shadow(theme)}>
            {SHADOW_STOPS.map(({ offset, opacity }) => (
              <stop
                key={offset}
                offset={offset}
                stopColor={SHADOW_INK[theme]}
                stopOpacity={opacity}
              />
            ))}
          </radialGradient>
        ))}
      </defs>
      {retes.map((rete, index) => (
        <g key={index}>
          <path d={rete.disc} fill={STILL_DISC.color} fillOpacity={STILL_DISC.opacity} />
          {/* No stroke: by day the stylesheet sets one, and a width of 0 keeps it from showing. */}
          <g className="hero-faces" strokeWidth="0">
            {rete.shadows.map(({ id, matrix }) => (
              <circle
                key={id}
                r="1"
                transform={`matrix(${matrix.join(" ")})`}
                fill={`url(#${shadow("night")})`}
                style={dayOf(`url(#${shadow("day")})`)}
              />
            ))}
            <Shape paint={rete.band} />
            <Shape paint={rete.inner} />
            <Shape paint={rete.scale} />
          </g>
          {/* A hairline in each face's own colour closes the seams between neighbouring faces. */}
          {rete.islands.map(({ id, paths }) => (
            <g key={id} className="hero-faces" strokeWidth="0.6" strokeLinejoin="round">
              {paths.map((paint, path) => (
                <Shape key={path} paint={paint} />
              ))}
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

// The hero as a flat picture, drawn on the server from the same model as the 3D scene
// (lib/hero/illustration.ts), once per arrangement; the stylesheet shows the one the stage's shape
// calls for. Every visitor sees it first; without WebGL 2, under reduced motion, after a lost
// context or a failed chunk, it is all there is. It holds both themes: a shape has its night colour
// as its attributes and its day colour in `--d`, so the page is right before any script has run.
export function HeroIllustration({ art }: { art: Illustration }) {
  return (
    <>
      {arrangementList.map((arrangement) => (
        <Still key={arrangement} still={art[arrangement]} />
      ))}
    </>
  );
}

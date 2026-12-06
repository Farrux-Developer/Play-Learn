import type { CSSProperties } from "react";
import type { Illustration } from "@/lib/hero/illustration";
import { GLOW, PATH_STROKE, STAGE } from "@/lib/hero/layout";
import { looks } from "@/lib/theme/atmosphere";

// The hero scene as a flat picture, drawn on the server from the same data as the 3D scene. Every
// visitor sees it first; without WebGL, or with reduced motion, it is all they need to see. It holds
// both themes at once: a face has its night colour as `fill` and its day colour in `--d`, and the
// stylesheet chooses (app/globals.css), so the page is right before any script has run.
export function HeroIllustration({ art: { glows, links, faces, stars, clouds } }: { art: Illustration }) {
  return (
    <svg
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      className="size-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {glows.map(({ id, color }) => (
          <radialGradient key={id} id={`hero-glow-${id}`}>
            <stop
              className="hero-glow-core"
              offset="0"
              stopColor={color}
              stopOpacity={GLOW.opacity}
              style={{ "--day-opacity": GLOW.opacity * looks.day.glow } as CSSProperties}
            />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
        <radialGradient id="hero-cloud">
          <stop offset="0" stopColor="#fff6ec" stopOpacity="1" />
          <stop offset="1" stopColor="#fff6ec" stopOpacity="0" />
        </radialGradient>
        {links.map(({ from, to }, index) => (
          <linearGradient
            key={index}
            id={`hero-link-${index}`}
            gradientUnits="userSpaceOnUse"
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
          >
            <stop offset="0" stopColor={from.color} />
            <stop offset="1" stopColor={to.color} />
          </linearGradient>
        ))}
      </defs>
      <g className="hero-stars" fill="#e8eeff">
        {stars.map(({ cx, cy, r, opacity }, index) => (
          <circle key={index} cx={cx} cy={cy} r={r} opacity={opacity} />
        ))}
      </g>
      <g className="hero-clouds" fill="url(#hero-cloud)">
        {clouds.map(({ cx, cy, rx, ry, opacity }, index) => (
          <ellipse key={index} cx={cx} cy={cy} rx={rx} ry={ry} opacity={opacity} />
        ))}
      </g>
      {glows.map(({ id, cx, cy, rx, ry }) => (
        <ellipse key={id} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#hero-glow-${id})`} />
      ))}
      <g fill="none" strokeLinecap="round">
        {links.map(({ d }, index) => (
          <g key={index} stroke={`url(#hero-link-${index})`}>
            <path d={d} strokeWidth={PATH_STROKE.glow} strokeOpacity={PATH_STROKE.glowOpacity} />
            <path d={d} strokeWidth={PATH_STROKE.line} strokeDasharray="10 6" />
          </g>
        ))}
      </g>
      {/* A hairline in each face's own color closes the seams between neighbouring faces. */}
      <g strokeWidth="0.6" strokeLinejoin="round">
        {faces.map(({ d, fill, day }, index) => (
          <path
            key={index}
            className="hero-face"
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

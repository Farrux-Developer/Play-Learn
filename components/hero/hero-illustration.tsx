import type { Illustration } from "@/lib/hero/illustration";
import { GLOW, PATH_STROKE, STAGE } from "@/lib/hero/layout";

// The hero scene as a flat picture, drawn on the server from the same data as the 3D scene. Every
// visitor sees it first; without WebGL, or with reduced motion, it is all they need to see.
export function HeroIllustration({ art: { glows, links, faces } }: { art: Illustration }) {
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
            <stop offset="0" stopColor={color} stopOpacity={GLOW.opacity} />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        ))}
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
        {faces.map(({ d, fill }, index) => (
          <path key={index} d={d} fill={fill} stroke={fill} />
        ))}
      </g>
    </svg>
  );
}

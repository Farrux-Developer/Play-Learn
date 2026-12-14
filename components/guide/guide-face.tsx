import type { Ref } from "react";

// The guide: a robot that is a lantern. A handle on its head, a lit face behind glass, two arms and
// two feet, in the clay colours of the site. The parts that move carry `data-part`
// (components/guide/guide-robot.tsx moves them).
export function GuideFace({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 120"
      aria-hidden="true"
      focusable="false"
      className="size-full overflow-visible"
    >
      <ellipse cx="50" cy="114" rx="27" ry="4" className="fill-foreground/15" />
      <g data-part="body" style={{ transformOrigin: "50px 112px" }}>
        <path d="M37 22a13 13 0 0 1 26 0" fill="none" strokeWidth="5" className="stroke-wood" />
        <g data-part="arm-left" style={{ transformOrigin: "22px 66px" }}>
          <path
            d="M22 66q-13 6-11 19"
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            className="stroke-island-ai-side"
          />
          <circle cx="11" cy="87" r="5.5" className="fill-island-backend" />
        </g>
        <g data-part="arm-right" style={{ transformOrigin: "78px 66px" }}>
          <path
            d="M78 66q13 6 11 19"
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            className="stroke-island-ai-side"
          />
          <circle cx="89" cy="87" r="5.5" className="fill-island-backend" />
        </g>
        <rect x="33" y="98" width="12" height="14" rx="5" className="fill-island-ai-side" />
        <rect x="55" y="98" width="12" height="14" rx="5" className="fill-island-ai-side" />
        <path d="M30 34l6-12h28l6 12z" className="fill-island-ai-side" />
        <rect x="20" y="32" width="60" height="70" rx="17" className="fill-island-ai" />
        <path
          d="M66 32h-3a17 17 0 0 1 8 14v42a17 17 0 0 1-9 14h1a17 17 0 0 0 17-17V49a17 17 0 0 0-14-17z"
          className="fill-island-ai-side"
        />
        <rect x="27" y="42" width="46" height="40" rx="13" fill="#ffe9bd" />
        <ellipse
          data-part="glow"
          style={{ transformOrigin: "50px 64px" }}
          cx="50"
          cy="64"
          rx="17"
          ry="14"
          fill="#ffd27a"
        />
        <g data-part="eyes">
          <g data-part="lids">
            <ellipse cx="40.5" cy="60" rx="4.2" ry="5.6" fill="#3b2c22" />
            <ellipse cx="59.5" cy="60" rx="4.2" ry="5.6" fill="#3b2c22" />
            <circle cx="42" cy="57.8" r="1.4" fill="#fff8ea" />
            <circle cx="61" cy="57.8" r="1.4" fill="#fff8ea" />
          </g>
        </g>
        <path
          data-part="mouth"
          d="M44 71q6 5 12 0"
          fill="none"
          stroke="#3b2c22"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="33.5" cy="70" r="3" fill="#f0a58c" />
        <circle cx="66.5" cy="70" r="3" fill="#f0a58c" />
        <rect x="38" y="88" width="24" height="7" rx="3.5" className="fill-island-backend" />
      </g>
    </svg>
  );
}

import { WORLD_HEIGHT, WORLD_WIDTH } from "@/lib/games/web/world";

// What the learner's world stands on: the sky, the two shores and the chasm with water, in the
// theme's tokens. The learner's page is drawn over it, in the same 480 by 270 units. The server
// draws it as the stage's still picture; decoration either way.
export function WorldBackdrop() {
  return (
    <svg
      viewBox={`0 0 ${String(WORLD_WIDTH)} ${String(WORLD_HEIGHT)}`}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <rect width={WORLD_WIDTH} height={WORLD_HEIGHT} className="fill-muted" />
      <circle cx="408" cy="46" r="18" className="fill-warning/40" />
      <rect y="214" width={WORLD_WIDTH} height="56" className="fill-primary/35" />
      <path
        d="M160 230q10-6 20 0t20 0M236 246q10-6 20 0t20 0M190 258q10-6 20 0t20 0"
        fill="none"
        className="stroke-primary/70"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* The two shores: rock under a band of earth and a bright top. */}
      <path d="M0 166h148v104H0zM332 166h148v104H332z" className="fill-island-web-rock" />
      <path d="M0 166h148v18H0zM332 166h148v18H332z" className="fill-island-web-side" />
      <path d="M0 166h148v6H0zM332 166h148v6H332z" className="fill-island-web" />
      <path
        d="M20 204h30M70 228h46M24 250h40M352 210h44M412 236h40M360 254h30"
        className="stroke-island-web-side"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* The lantern robot, the mentor, waits on the near shore. */}
      <g transform="translate(78 126)">
        <rect
          x="0"
          y="12"
          width="28"
          height="28"
          rx="6"
          className="fill-card stroke-foreground/60"
          strokeWidth="2"
        />
        <circle cx="9" cy="24" r="3" className="fill-foreground" />
        <circle cx="19" cy="24" r="3" className="fill-foreground" />
        <path d="M14 12V4" className="stroke-foreground/60" strokeWidth="2" />
        <circle cx="14" cy="3" r="3.5" className="fill-warning" />
      </g>
    </svg>
  );
}

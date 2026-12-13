import type { LevelScene } from "@/content/world-schema";
import { ISLAND_RADIUS, diorama } from "@/lib/world/diorama";

// The diorama as a still picture, seen from the side: the sky, the two islands in their
// direction's colours (the top and the side, as the scene paints them), the places of the bridge
// still to be built as hairline outlines, and the mentor's wood lantern. It holds the scene's place
// until the canvas takes over, and stays without WebGL. Its colours are the theme's tokens and the
// `dir-*` class around it, so it follows the theme from the first paint.
export function LevelPicture({ layout }: { layout: LevelScene }) {
  const { near, far, places, mentor } = diorama(layout);
  const width = far[0] - near[0] + ISLAND_RADIUS * 2 + 3;
  const height = width * 0.75;
  // y grows downward in SVG: the islands' tops sit a little below the middle.
  const top = -height * 0.55;
  // The rock under an island, cut on the 45° grid of the khatam: a slab that narrows to a keel.
  const rock = (x: number) =>
    [
      [x - ISLAND_RADIUS, 0],
      [x + ISLAND_RADIUS, 0],
      [x + ISLAND_RADIUS * 0.55, 0.45],
      [x + ISLAND_RADIUS * 0.1, 1.4],
      [x - ISLAND_RADIUS * 0.45, 0.9],
      [x - ISLAND_RADIUS * 0.8, 0.4],
    ]
      .map(([px, py]) => `${String(px)},${String(py)}`)
      .join(" ");
  const gradient = `level-sky-${String(layout.gap)}-${String(layout.slots)}`;
  const [mx, my] = [mentor[0], -mentor[1]];

  return (
    <svg
      data-testid="level-picture"
      aria-hidden="true"
      viewBox={`${String(-width / 2)} ${String(top)} ${String(width)} ${String(height)}`}
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky-horizon)" }} />
        </linearGradient>
      </defs>
      <rect x={-width / 2} y={top} width={width} height={height} fill={`url(#${gradient})`} />
      {[near[0], far[0]].map((x) => (
        <g key={x}>
          <polygon points={rock(x)} className="fill-dir-deep" />
          <rect
            x={x - ISLAND_RADIUS}
            y={-0.14}
            width={ISLAND_RADIUS * 2}
            height={0.16}
            className="fill-dir"
          />
        </g>
      ))}
      {places.map((place) => (
        <rect
          key={place.x}
          x={place.x - place.width * 0.45}
          y={-0.11}
          width={place.width * 0.9}
          height={0.22}
          className="fill-none stroke-foreground/40"
          strokeWidth={0.03}
          strokeDasharray="0.12 0.08"
        />
      ))}
      {/* The mentor: a lantern of wood under a cap of the island's side. */}
      <circle cx={mx} cy={my} r={0.24} className="fill-wood" />
      <rect x={mx - 0.15} y={my - 0.33} width={0.3} height={0.1} className="fill-dir-deep" />
    </svg>
  );
}

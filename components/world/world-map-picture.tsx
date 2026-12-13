import { cn } from "@/lib/utils";
import { type LevelState, worldMap } from "@/lib/world/map";

// A beacon by the level's state, as the scene draws it: wood once won (the active state is wood),
// the glazed key's colour and larger for the level to take next, quiet for the rest. Decoration:
// the list of levels says the same in words, with a shape beside each.
const beaconClass: Record<LevelState, string> = {
  won: "fill-wood",
  next: "fill-primary stroke-wood",
  open: "fill-muted-foreground/60",
};

// The map's islands as a still picture, seen a little from above: the sky, the chain of islands
// in their direction's colours, the paths between them and a beacon over each, a diamond like the
// scene's. It holds the scene's place until the canvas takes over, and stays without WebGL. Its
// colours are the theme's tokens and the `dir-*` class around it, so it follows the theme from the
// first paint.
export function WorldMapPicture({ states }: { states: readonly LevelState[] }) {
  const { islands, paths, radius } = worldMap(states.length);
  // The box is 2:1 like the frame, so slicing crops nothing.
  // An oblique view: what is nearer the camera (larger z) sits lower.
  const project = ([x, y, z]: readonly number[]) => [x, -y + z * 0.4] as const;
  const halfWidth = Math.abs(islands[0]?.[0] ?? 0) + radius + 0.8;
  const width = halfWidth * 2;
  const height = width * 0.5;
  const top = -height * 0.55;

  return (
    <svg
      data-testid="world-map-picture"
      aria-hidden="true"
      viewBox={`${String(-halfWidth)} ${String(top)} ${String(width)} ${String(height)}`}
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
    >
      <defs>
        <linearGradient id="world-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sky-top)" }} />
          <stop offset="1" style={{ stopColor: "var(--sky-horizon)" }} />
        </linearGradient>
      </defs>
      {/* Exactly the frame: a shape that reaches past it would cover the page's text for a
          checker that goes by bounding boxes, though the box clips it. */}
      <rect x={-halfWidth} y={top} width={width} height={height} fill="url(#world-map-sky)" />
      {paths.map((path, index) => (
        <polyline
          key={index}
          points={path.map((point) => project(point).join(",")).join(" ")}
          className={cn(
            "fill-none",
            states[index] === "won" ? "stroke-wood" : "stroke-foreground/30",
          )}
          strokeWidth={states[index] === "won" ? 0.05 : 0.035}
          strokeDasharray="0.14 0.09"
        />
      ))}
      {islands.map((island, index) => {
        const [x, y] = project(island);
        const state = states[index] ?? "open";
        // Half the diamond's height; its width is less, as the scene's octahedron seen turning.
        const size = state === "next" ? 0.26 : 0.18;
        const beaconY = y - 0.6;

        return (
          <g key={index}>
            <polygon
              points={[
                [x - radius, y],
                [x + radius, y],
                [x + radius * 0.5, y + radius * 0.5],
                [x, y + radius * 1.1],
                [x - radius * 0.55, y + radius * 0.55],
              ]
                .map((point) => point.join(","))
                .join(" ")}
              className="fill-dir-deep"
            />
            <ellipse cx={x} cy={y} rx={radius} ry={radius * 0.3} className="fill-dir" />
            <polygon
              points={[
                [x, beaconY - size],
                [x + size * 0.7, beaconY],
                [x, beaconY + size],
                [x - size * 0.7, beaconY],
              ]
                .map((point) => point.join(","))
                .join(" ")}
              className={beaconClass[state]}
              strokeWidth={0.04}
            />
          </g>
        );
      })}
    </svg>
  );
}

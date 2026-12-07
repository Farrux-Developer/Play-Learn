import { cn } from "@/lib/utils";
import { type LevelState, worldMap } from "@/lib/world/map";

const beaconClass: Record<LevelState, string> = {
  won: "fill-success",
  next: "fill-primary",
  open: "fill-muted-foreground/70",
};

// The map's islands as a still picture, seen a little from above: the sky, the chain of islands,
// the paths between them and a beacon over each, coloured by the level's state. It holds the
// scene's place until the canvas takes over, and stays without WebGL. Its colours are the theme's
// tokens, so it follows the theme from the first paint.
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
            states[index] === "won" ? "stroke-success/80" : "stroke-foreground/30",
          )}
          strokeWidth={0.06}
          strokeDasharray="0.14 0.09"
        />
      ))}
      {islands.map((island, index) => {
        const [x, y] = project(island);

        return (
          <g key={index}>
            <polygon
              points={[
                [x - radius, y],
                [x + radius, y],
                [x + radius * 0.4, y + radius * 0.9],
                [x - radius * 0.3, y + radius * 1.1],
              ]
                .map((point) => point.join(","))
                .join(" ")}
              className="fill-muted-foreground/60"
            />
            <ellipse cx={x} cy={y} rx={radius} ry={radius * 0.3} className="fill-success/70" />
            <circle
              cx={x}
              cy={y - 0.55}
              r={states[index] === "next" ? 0.2 : 0.14}
              className={beaconClass[states[index] ?? "open"]}
            />
          </g>
        );
      })}
    </svg>
  );
}

import { islandColors } from "@/lib/design-tokens";
import type { CityModel } from "@/lib/games/city/model";
import { EDGE, FRAME, PLOT, paintOf, shade } from "@/lib/games/city/paint";
import { SETBACK } from "@/lib/games/city/parts";
import { PLOT_HEIGHT, PLOT_WIDTH } from "@/lib/games/city/plot";
import { UNIT } from "@/lib/games/city/model";
import { VIEW_HEIGHT, VIEW_WIDTH, boxFaces, depthOf, islandRings } from "@/lib/games/city/view";

// Coder City as a still picture: the island, the plot and every building that stands, through the
// same camera as the 3D scene (lib/games/city/view.ts). Pure, so the server draws it before the
// game has loaded, and it stays where WebGL 2 is missing or motion is unwelcome. Decoration: the
// page says in words what the city holds.

const emptyCity: CityModel = {
  width: PLOT_WIDTH / UNIT,
  depth: PLOT_HEIGHT / UNIT,
  buildings: [],
};

const outline = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ");

function Box({
  box,
  wall,
  lid,
}: {
  box: Parameters<typeof boxFaces>[0];
  wall: string;
  lid: string;
}) {
  const faces = boxFaces(box);

  return (
    <g>
      {faces.map((face, index) => (
        <polygon
          key={index}
          points={outline(face.points)}
          fill={index === faces.length - 1 ? lid : shade(wall, face.shade)}
          stroke={EDGE}
          strokeWidth={0.03}
        />
      ))}
    </g>
  );
}

export function CityPicture({ model = emptyCity }: { model?: CityModel }) {
  const [top, edge] = islandRings();
  const plot = {
    x: 0,
    z: 0,
    width: model.width,
    depth: model.depth,
    base: 0,
    height: 0.1,
    turn: 0,
  };
  const paint = islandColors.web;
  const standing = model.buildings
    .filter((building) => !building.falls)
    .toSorted(
      (a, b) =>
        depthOf([b.x, b.base + b.height, b.z]) - depthOf([a.x, a.base + a.height, a.z]) ||
        a.base - b.base,
    );

  return (
    <svg
      viewBox={`${String(-VIEW_WIDTH / 2)} ${String(-VIEW_HEIGHT / 2)} ${String(VIEW_WIDTH)} ${String(VIEW_HEIGHT)}`}
      className="absolute inset-0 size-full"
      aria-hidden="true"
      focusable="false"
    >
      <polygon points={outline(edge)} fill={paint.side} />
      <polygon points={outline(top)} fill={paint.top} />
      <Box
        box={{ ...plot, width: model.width + 0.5, depth: model.depth + 0.5, height: 0.1 }}
        wall={FRAME}
        lid={FRAME}
      />
      <Box box={{ ...plot, base: 0.1, height: 0.01 }} wall={PLOT} lid={PLOT} />
      {standing.map((building) => {
        const { wall, lid } = paintOf(building);
        const back = building.kind === "plot" || building.kind === "road" ? 0 : SETBACK;
        const box = {
          ...building,
          width: Math.max(building.width - back, 0.1),
          depth: Math.max(building.depth - back, 0.1),
        };

        return <Box key={building.key} box={box} wall={wall} lid={lid} />;
      })}
    </svg>
  );
}

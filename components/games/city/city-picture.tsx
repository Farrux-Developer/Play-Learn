import { islandColors } from "@/lib/design-tokens";
import type { CityModel } from "@/lib/games/city/model";
import { EDGE, paintOf, shade } from "@/lib/games/city/paint";
import { PLOT_HEIGHT, PLOT_WIDTH } from "@/lib/games/city/plot";
import { UNIT } from "@/lib/games/city/model";
import { VIEW_HEIGHT, VIEW_WIDTH, boxFaces, depthOf, islandOf } from "@/lib/games/city/view";

// Coder City as a still picture: the island, the plot and every building that stands, through the
// same camera as the 3D scene (lib/games/city/view.ts). Pure, so the server draws it before the
// game has loaded, and it stays where WebGL 2 is missing or motion is unwelcome. Decoration: the
// page says in words what the city holds.

const emptyCity: CityModel = {
  width: PLOT_WIDTH / UNIT,
  depth: PLOT_HEIGHT / UNIT,
  buildings: [],
};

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
          points={face.points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ")}
          fill={index === faces.length - 1 ? lid : shade(wall, face.shade)}
          stroke={EDGE}
          strokeWidth={0.03}
        />
      ))}
    </g>
  );
}

export function CityPicture({ model = emptyCity }: { model?: CityModel }) {
  const island = islandOf(model);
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
      <Box
        box={{ ...island, base: -island.height * 3, height: island.height * 2 }}
        wall={paint.rock}
        lid={paint.side}
      />
      <Box box={island} wall={paint.side} lid={paint.top} />
      <Box
        box={{ x: 0, z: 0, width: model.width, depth: model.depth, base: 0, height: 0.02, turn: 0 }}
        wall={shade(paint.top, 0.85)}
        lid={shade(paint.top, 0.85)}
      />
      {standing.map((building) => {
        const { wall, lid } = paintOf(building);
        return <Box key={building.key} box={building} wall={wall} lid={lid} />;
      })}
    </svg>
  );
}

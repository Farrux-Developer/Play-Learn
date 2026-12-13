import { islandColors } from "@/lib/design-tokens";
import { type Blueprint, type Floor, type NodeKind, DOCK } from "@/lib/games/warehouse/layout";
import { lampColours, methodColours } from "@/lib/games/warehouse/models";
import type { Timeline } from "@/lib/games/warehouse/timeline";
import {
  type RackView,
  type Spot,
  TIER,
  beltsOf,
  parcelsAt,
  placesOf,
  racksFraming,
  rackTiers,
  spotOf,
  yardFraming,
  yardOf,
} from "@/lib/games/warehouse/view";
import { projector } from "@/lib/scene-kit/project";

// Warehouse-Server as a still drawing, through the same camera as the 3D scene
// (components/three/warehouse-scene.tsx): what stands before the scene starts, and for good without
// WebGL 2 or under reduced motion, when the player's slider moves its parcels. Decoration: the page
// says in words what it shows.

const WIDTH = 480;
const HEIGHT = 300;

type Project = ReturnType<typeof projector>;
type Spot3 = readonly [number, number, number];

const points = (project: Project, spots: readonly Spot3[]) =>
  spots
    .map(([x, y, z]) => {
      const spot = project.at(x, y, z);

      return `${spot.x.toFixed(1)},${spot.y.toFixed(1)}`;
    })
    .join(" ");

function Island({ project, radius }: { project: Project; radius: number }) {
  const ring = (reach: number, y: number) =>
    Array.from({ length: 10 }, (_, index): Spot3 => {
      const angle = ((index + 0.5) / 10) * Math.PI * 2;

      return [Math.sin(angle) * reach, y, Math.cos(angle) * reach];
    });
  const { top, side, rock } = islandColors.backend;

  return (
    <>
      <polygon points={points(project, ring(radius * 0.78, -2))} fill={rock} />
      <polygon points={points(project, ring(radius * 0.94, -0.8))} fill={side} />
      <polygon points={points(project, ring(radius, 0))} fill={top} />
    </>
  );
}

// A box standing on the floor: the three faces that the camera sees.
function Box({
  project,
  at: [x, y, z],
  size: [w, h, d],
  fill,
}: {
  project: Project;
  at: Spot3;
  size: Spot3;
  fill: string;
}) {
  const [l, r, f, b] = [x - w / 2, x + w / 2, z + d / 2, z - d / 2];
  const face = (spots: readonly Spot3[], shade: number) => (
    <polygon
      points={points(project, spots)}
      fill={fill}
      style={{ filter: `brightness(${shade})` }}
    />
  );

  return (
    <>
      {face(
        [
          [l, y, f],
          [r, y, f],
          [r, y + h, f],
          [l, y + h, f],
        ],
        0.92,
      )}
      {face(
        [
          [r, y, f],
          [r, y, b],
          [r, y + h, b],
          [r, y + h, f],
        ],
        0.78,
      )}
      {face(
        [
          [l, y + h, f],
          [r, y + h, f],
          [r, y + h, b],
          [l, y + h, b],
        ],
        1.06,
      )}
    </>
  );
}

const PAVING = "#ecd9b6";

function Yard({ project, half: [x, z] }: { project: Project; half: Spot }) {
  return (
    <polygon
      points={points(project, [
        [-x, 0.04, z],
        [x, 0.04, z],
        [x, 0.04, -z],
        [-x, 0.04, -z],
      ])}
      fill={PAVING}
      stroke="#c99a63"
      strokeWidth="3"
    />
  );
}

const machineFills: Readonly<Record<NodeKind, string>> = {
  dock: islandColors.backend.side,
  gate: islandColors.backend.top,
  guard: "#fbf0dc",
  desk: islandColors.web.top,
  cache: islandColors.ai.top,
  queue: "#8d8a83",
  worker: islandColors.backend.top,
  balancer: "#f7d36b",
  replica: islandColors.ai.top,
  rack: "#c99a63",
};

const machineSizes: Readonly<Record<NodeKind, Spot3>> = {
  dock: [1.3, 1.5, 1.5],
  gate: [0.5, 1.5, 1.2],
  guard: [0.8, 1.2, 1],
  desk: [0.8, 0.8, 1.1],
  cache: [0.8, 1.2, 1.1],
  queue: [1.4, 0.4, 1.3],
  worker: [0.8, 1.1, 0.9],
  balancer: [0.9, 1.1, 0.9],
  replica: [0.8, 1.1, 0.9],
  rack: [0.8, 1.7, 1.1],
};

export function FloorPicture({
  blueprint,
  floor,
  timeline,
  tick,
}: {
  blueprint: Blueprint;
  floor: Floor;
  timeline: Timeline | undefined;
  tick: number;
}) {
  const half = yardOf(blueprint);
  const project = projector(yardFraming(half), WIDTH, HEIGHT);
  const places = placesOf(blueprint);
  const parcels: { x: number; y: number; fill: string; r: number }[] = [];
  if (timeline) {
    parcelsAt(timeline, tick, places, ({ x, y, z, scale, look, method }) => {
      const spot = project.at(x, y, z);
      parcels.push({
        ...spot,
        r: scale * project.scale * 0.17,
        fill: look === "way" ? (methodColours[method] ?? "#fff") : lampColours[look],
      });
    });
  }

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <Island project={project} radius={Math.hypot(half[0], half[1]) * 0.92 + 1.6} />
      <Yard project={project} half={half} />
      {beltsOf(blueprint, floor).map(({ path, isRunning }, index) => (
        <polyline
          key={index}
          points={points(
            project,
            path.map(([x, z]): Spot3 => [x, 0.2, z]),
          )}
          fill="none"
          stroke={isRunning ? "#6b5a4d" : "#d3bf98"}
          strokeWidth={project.scale * 0.36}
          strokeLinejoin="round"
        />
      ))}
      {[...blueprint.fixtures, ...blueprint.pads]
        .sort((a, b) => a.row - b.row || a.col - b.col)
        .map((spot) => {
          const [x, z] = spotOf(blueprint, spot);
          const node = floor.nodes.find(({ id }) => id === spot.id);
          if (!node) {
            return (
              <polygon
                key={spot.id}
                points={points(project, [
                  [x - 0.65, 0.06, z + 0.65],
                  [x + 0.65, 0.06, z + 0.65],
                  [x + 0.65, 0.06, z - 0.65],
                  [x - 0.65, 0.06, z - 0.65],
                ])}
                fill="#fbf0dc"
                stroke="#c96f4a"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
            );
          }

          return (
            <Box
              key={spot.id}
              project={project}
              at={[x, 0.04, z]}
              size={machineSizes[spot.id === DOCK ? "dock" : node.kind]}
              fill={machineFills[node.kind]}
            />
          );
        })}
      {parcels.map(({ x, y, fill, r }, index) => (
        <rect
          key={index}
          x={x - r}
          y={y - r}
          width={r * 2}
          height={r * 2}
          rx={r * 0.3}
          fill={fill}
        />
      ))}
    </svg>
  );
}

function Robot({ project, at: [x, z], fill }: { project: Project; at: Spot; fill: string }) {
  return (
    <>
      <Box project={project} at={[x, 0, z]} size={[0.6, 0.8, 0.5]} fill={fill} />
      <Box project={project} at={[x, 0.85, z]} size={[0.6, 0.45, 0.45]} fill="#fbf0dc" />
    </>
  );
}

export function RacksPicture({ racks }: { racks: readonly RackView[] }) {
  const project = projector(racksFraming, WIDTH, HEIGHT);

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <Island project={project} radius={8.4} />
      <Yard project={project} half={[6.1, 3.6]} />
      {Array.from({ length: rackTiers }, (_, tier) => (
        <Box
          key={tier}
          project={project}
          at={[0, 0.16 + tier * TIER, -1.2]}
          size={[9.2, 0.08, 0.72]}
          fill="#c99a63"
        />
      ))}
      {racks.map((rack) =>
        rack.boxes.map(([x, y, z], index) => (
          <Box
            key={`${rack.name}-${String(index)}`}
            project={project}
            at={[x, y - 0.15, z]}
            size={[0.34, 0.3, 0.34]}
            fill={rack.picked.includes(index) ? lampColours.ok : "#d9a860"}
          />
        )),
      )}
      <Robot project={project} at={[4.9, 1.4]} fill={islandColors.backend.top} />
    </svg>
  );
}

export function RacePicture() {
  const project = projector(racksFraming, WIDTH, HEIGHT);

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <Island project={project} radius={7.6} />
      <Yard project={project} half={[5.2, 3.4]} />
      <Box project={project} at={[0, 0, 0]} size={[1.4, 1.3, 1.4]} fill="#fbf0dc" />
      <Box project={project} at={[0, 1.3, 0]} size={[0.5, 0.6, 0.5]} fill="#f7c766" />
      <Robot project={project} at={[-2.9, 0.6]} fill={islandColors.backend.top} />
      <Robot project={project} at={[2.9, 0.6]} fill={islandColors.ai.top} />
    </svg>
  );
}

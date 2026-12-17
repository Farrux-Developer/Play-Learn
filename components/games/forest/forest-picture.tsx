import type { ReactNode } from "react";
import { islandColors } from "@/lib/design-tokens";
import {
  FLOOR,
  type FloorScene,
  type ForestScene,
  type Spot3,
  berryColour,
  floorColour,
  forestFraming,
  nestColours,
  opinionGrid,
  reliefPeak,
  skyAt,
  skyFraming,
  spotCount,
} from "@/lib/games/forest/scene";
import { RELIEF } from "@/lib/games/forest/regression";
import { projector } from "@/lib/scene-kit/project";

// Neuro-Forest as a still drawing, through the same camera as the 3D scene
// (components/three/forest-scene.tsx): what stands before the scene starts, and for good without
// WebGL 2 or under reduced motion. Decoration: the page says in words what it shows.

const WIDTH = 480;
const HEIGHT = 300;
const CELLS = 16;

type Project = ReturnType<typeof projector>;

const path = (project: Project, points: readonly Spot3[]) =>
  points
    .map(([x, y, z]) => {
      const spot = project.at(x, y, z);

      return `${spot.x.toFixed(1)},${spot.y.toFixed(1)}`;
    })
    .join(" ");

const rgb = ([r, g, b]: readonly [number, number, number]) =>
  `rgb(${String(r)} ${String(g)} ${String(b)})`;

function Island({ project }: { project: Project }) {
  const corner = (index: number, reach: number, y: number): Spot3 => {
    const angle = ((index + 0.5) / 8) * Math.PI * 2;

    return [Math.sin(angle) * reach, y, Math.cos(angle) * reach];
  };
  const ring = (reach: number, y: number) =>
    Array.from({ length: 8 }, (_, index) => corner(index, reach, y));
  const { top, side, rock } = islandColors.ai;

  return (
    <>
      <polygon points={path(project, ring(5.4, -1.6))} fill={rock} />
      <polygon points={path(project, ring(6.4, -0.6))} fill={side} />
      <polygon points={path(project, ring(7, 0))} fill={top} />
    </>
  );
}

function Tree({ project, x, z, size }: { project: Project; x: number; z: number; size: number }) {
  const foot = project.at(x, 0, z);
  const crown = project.at(x, size * 1.1, z);
  const r = size * 0.55 * project.scale;

  return (
    <>
      <line
        x1={foot.x}
        y1={foot.y}
        x2={crown.x}
        y2={crown.y}
        stroke="#8a5f41"
        strokeWidth={size * 4}
      />
      <circle cx={crown.x} cy={crown.y} r={r} fill="#5c9c70" />
      <circle cx={crown.x - r * 0.3} cy={crown.y - r * 0.3} r={r * 0.55} fill="#7bb069" />
    </>
  );
}

const WOOD: readonly (readonly [number, number, number])[] = [
  [-5.4, -2.4, 1.5],
  [-4.4, -4.1, 1.3],
  [-2.6, -5.2, 1.5],
  [2.7, -5.1, 1.4],
  [4.3, -4, 1.6],
  [5.5, -2.2, 1.3],
  [-5.8, 0.6, 1.2],
  [5.8, 0.8, 1.4],
];

function Floor({
  project,
  scene,
  selected,
}: {
  project: Project;
  scene: FloorScene;
  selected?: number;
}) {
  const cell = (FLOOR * 2) / CELLS;
  const corners = (x: number, z: number, size: number): Spot3[] => [
    [x, 0.12, z],
    [x + size, 0.12, z],
    [x + size, 0.12, z - size],
    [x, 0.12, z - size],
  ];
  const edge = FLOOR + 0.18;
  // Far berries first, so that the near ones stand in front.
  const berries = scene.berries
    .map((berry, index) => ({ ...berry, index }))
    .sort((a, b) => a.z - b.z);

  return (
    <>
      <polygon points={path(project, corners(-edge, edge, edge * 2))} fill="#c99a63" />
      {scene.opinion ? (
        opinionGrid(scene.opinion, CELLS).map((value, index) => (
          <polygon
            key={index}
            points={path(
              project,
              corners(
                -FLOOR + (index % CELLS) * cell,
                FLOOR - Math.floor(index / CELLS) * cell,
                cell * 1.03,
              ),
            )}
            fill={rgb(floorColour(value))}
          />
        ))
      ) : (
        <polygon
          points={path(project, corners(-FLOOR, FLOOR, FLOOR * 2))}
          fill={rgb(floorColour(0.5))}
        />
      )}
      {scene.groves.map(({ x, z, isVisited }) => {
        const foot = project.at(x, 0.12, z);

        return (
          <g key={`${String(x)}:${String(z)}`} transform={`translate(${foot.x} ${foot.y})`}>
            <line y2="-26" stroke="#8a5f41" strokeWidth="2" />
            <path d="M1 -26h14v9H1z" fill={isVisited ? "#8fc07f" : "#f2c46b"} />
          </g>
        );
      })}
      {berries.map((berry) => {
        const foot = project.at(berry.x, 0.12, berry.z);
        const r = (0.165 + 0.05 * berry.size) * (berries.length <= 24 ? 1.6 : 1.12) * project.scale;

        return (
          <g key={berry.index} transform={`translate(${foot.x} ${foot.y})`}>
            <ellipse rx={r * 1.18} ry={r * 0.5} opacity=".21" fill="#251233" />
            {berry.index === selected && (
              <ellipse
                cy={-r * 0.7}
                rx={r * 1.55}
                ry={r * 1.6}
                stroke="#fff"
                strokeWidth="3"
                fill="none"
              />
            )}
            {berry.basket === 1 && <ellipse rx={r * 1.5} ry={r * 0.95} fill="#8fc07f" />}
            {berry.basket === 0 && (
              <rect x={-r * 1.4} y={-r * 0.9} width={r * 2.8} height={r * 1.8} fill="#b9788f" />
            )}
            <circle cy={-r * 0.8} r={r} fill={berryColour(berry.hue)} />
            <circle cx={-r * 0.37} cy={-r * 1.2} r={r * 0.24} fill="white" opacity=".34" />
            {Array.from({ length: spotCount(berry.spots) }, (_, spot) => (
              <circle
                key={spot}
                cx={Math.cos(spot * 2.4) * r * 0.55}
                cy={-r * 0.8 + Math.sin(spot * 2.4) * r * 0.55}
                r={r * 0.17}
                fill="#fff8ea"
              />
            ))}
          </g>
        );
      })}
      {scene.totems &&
        (["edible", "poisonous"] as const).map((kind) => {
          const at = scene.totems?.[kind] ?? { hue: 0, spots: 0 };
          const foot = project.at(at.hue * FLOOR, 0.12, -at.spots * FLOOR);

          return (
            <g key={kind} transform={`translate(${foot.x} ${foot.y})`}>
              <rect x="-5" y="-30" width="10" height="30" fill="#c99a63" />
              {kind === "edible" ? (
                <circle cy="-34" r="8" fill="#8fc07f" />
              ) : (
                <path d="M-9 -28L0 -46L9 -28z" fill="#b9788f" />
              )}
            </g>
          );
        })}
      {scene.release?.frames.at(-1)?.map((spot, index) => {
        const foot = project.at(spot.x * FLOOR, 0.12, -spot.z * FLOOR);
        const isIll = scene.release?.outcomes[index] === "poisoned";

        return (
          <g key={index} transform={`translate(${foot.x} ${foot.y})`}>
            <path d="M-5 -9L-4 -18L0 -10L4 -18L5 -9z" fill={isIll ? "#a78bb5" : "#f4d9a8"} />
            <circle cy="-6" r="7" fill={isIll ? "#a78bb5" : "#f4d9a8"} />
            <circle cx="-2.5" cy="-7" r="1.1" fill="#33261f" />
            <circle cx="2.5" cy="-7" r="1.1" fill="#33261f" />
          </g>
        );
      })}
    </>
  );
}

function Sky({
  project,
  scene,
}: {
  project: Project;
  scene: Extract<ForestScene, { stage: "sky" }>;
}) {
  const board: Spot3[] = [
    [-3.7, 0.2, -0.4],
    [3.7, 0.2, -0.4],
    [3.7, 5.2, -0.4],
    [-3.7, 5.2, -0.4],
  ];

  return (
    <>
      <polygon
        points={path(project, board)}
        fill="#2d4750"
        stroke="#c99a63"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {scene.fireflies.map(({ x, y, foot }, index) => (
        <polyline
          key={index}
          points={path(project, [skyAt(x, y), skyAt(x, foot)])}
          stroke="#f08f84"
          strokeWidth="1.5"
        />
      ))}
      <polyline
        points={path(project, [skyAt(0, scene.line.b), skyAt(1, scene.line.w + scene.line.b)])}
        stroke="#f2e6d2"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {scene.fireflies.map(({ x, y }, index) => {
        const spot = project.at(...skyAt(x, y));

        return <circle key={index} cx={spot.x} cy={spot.y} r="4" fill="#f2c46b" />;
      })}
    </>
  );
}

function Valley({
  project,
  scene,
}: {
  project: Project;
  scene: Extract<ForestScene, { stage: "valley" }>;
}) {
  const { size } = RELIEF;
  const step = 3;
  const tones = ["#155761", "#2a7f88", "#5fa08f", "#a5bd92", "#e6c88f"];
  const at = (column: number, row: number): Spot3 => [
    (column / (size - 1)) * FLOOR * 2 - FLOOR,
    0.1 + (scene.relief[row * size + column] ?? 0) * reliefPeak,
    FLOOR - (row / (size - 1)) * FLOOR * 2,
  ];
  const cells: ReactNode[] = [];
  // From the far edge to the near one.
  for (let row = size - 1 - step; row >= 0; row -= step) {
    for (let column = 0; column + step < size; column += step) {
      const height = scene.relief[row * size + column] ?? 0;
      const tone = tones[Math.min(tones.length - 1, Math.floor(height * tones.length))];
      cells.push(
        <polygon
          key={`${String(row)}:${String(column)}`}
          points={path(project, [
            at(column, row),
            at(column + step, row),
            at(column + step, row + step),
            at(column, row + step),
          ])}
          fill={tone}
          stroke={tone}
          strokeWidth="0.6"
        />,
      );
    }
  }
  const ball = project.at(...(scene.path.at(-1) ?? [0, 0, 0]));

  return (
    <>
      {cells}
      <polyline
        points={path(project, scene.path)}
        fill="none"
        stroke="#fbf0dc"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx={ball.x} cy={ball.y - 6} r="7" fill="#f2c46b" stroke="#8a5f41" />
    </>
  );
}

function Oracle({
  project,
  scene,
}: {
  project: Project;
  scene: Extract<ForestScene, { stage: "oracle" }>;
}) {
  const foot = project.at(0, 0, -0.9);

  return (
    <>
      <rect x={foot.x - 7} y={foot.y - 70} width="14" height="70" fill="#8a5f41" />
      <circle cx={foot.x} cy={foot.y - 92} r="42" fill="#5c9c70" />
      <circle cx={foot.x} cy={foot.y - 92} r="54" fill="none" stroke="#ddb183" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = Math.PI * (0.08 + (0.84 * index) / 11);
        const spot = project.at(-Math.cos(angle) * 4.3, 1.5 + Math.sin(angle) * 2.9, -0.6);
        const answer = scene.answers.at(index);
        const tone = answer === undefined ? "#d9c9ad" : answer ? "#f2b65a" : "#6d7f8d";

        return <circle key={index} cx={spot.x} cy={spot.y} r="6" fill={tone} />;
      })}
      {(
        [
          [-3.1, 1.5],
          [-1.1, 2.6],
          [1.1, 2.6],
          [3.1, 1.5],
        ] as const
      ).map(([x, z], index) => {
        const spot = project.at(x, 0, z);

        return (
          <g key={x} transform={`translate(${spot.x} ${spot.y})`}>
            <path d="M-12 -20L-16 -8L-10 0H10L16 -8L12 -20z" fill={nestColours[index]} />
            <ellipse cy="-20" rx="13" ry="4" fill="#fbf0dc" />
          </g>
        );
      })}
    </>
  );
}

export function ForestPicture({ scene, selected }: { scene: ForestScene; selected?: number }) {
  const project = projector(scene.stage === "sky" ? skyFraming : forestFraming, WIDTH, HEIGHT);

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <Island project={project} />
      {WOOD.map(([x, z, size]) => (
        <Tree key={`${String(x)}:${String(z)}`} project={project} x={x} z={z} size={size} />
      ))}
      {scene.stage === "floor" && <Floor project={project} scene={scene} selected={selected} />}
      {scene.stage === "sky" && <Sky project={project} scene={scene} />}
      {scene.stage === "valley" && <Valley project={project} scene={scene} />}
      {scene.stage === "oracle" && <Oracle project={project} scene={scene} />}
    </svg>
  );
}

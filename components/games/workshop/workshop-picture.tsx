"use client";

import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import type { Box, Piece, WorkshopLevel } from "@/content/workshop-schema";
import { flagOf, projectPoint, screenOf } from "@/lib/games/workshop/camera";
import { HALF_WIDTH, HEIGHT, colliderOf, enemyAt } from "@/lib/games/workshop/engine";
import type { Pose } from "@/lib/games/workshop/camera";
import type { Cell } from "@/lib/games/workshop/share";
import {
  type Show,
  type StageClock,
  momentOfStage,
  stackOf,
  timeOfStage,
  trailOf,
  watchPose,
} from "@/lib/games/workshop/view";
import { DEPTH, lookOfSolid, runnerPaints } from "@/lib/games/workshop/models";

const WIDTH = 160;
const ASPECT = 1.6;
const TALL = WIDTH / ASPECT;

// The clay's own colours, the same in both themes, as the scene's are: top, front and side.
const looks = {
  ground: ["#9db565", "#c28a5b", "#9c6f52"],
  slab: ["#9db565", "#c28a5b", "#9c6f52"],
  ledge: ["#e6c08c", "#dcb17a", "#c99a63"],
  wall: ["#e79a88", "#e27f6d", "#c2705c"],
} as const;

type Project = (x: number, y: number, z: number) => { x: number; y: number };

const projectorOf =
  (pose: Pose): Project =>
  (x, y, z) => {
    const at = screenOf(projectPoint(pose, [x, y, z]));

    return { x: at.x * WIDTH, y: at.y * TALL };
  };

const text = (points: readonly { x: number; y: number }[]) =>
  points.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");

// A box as its three faces that the camera sees: the top, the front and the left side.
function Solid({
  box: { left, right, bottom, top },
  colours: [up, front, side],
  project,
  depth = DEPTH / 2,
}: {
  box: Box;
  colours: readonly [string, string, string];
  project: Project;
  depth?: number;
}) {
  return (
    <>
      <polygon
        fill={side}
        points={text([
          project(left, bottom, -depth),
          project(left, bottom, depth),
          project(left, top, depth),
          project(left, top, -depth),
        ])}
      />
      <polygon
        fill={front}
        points={text([
          project(left, bottom, depth),
          project(right, bottom, depth),
          project(right, top, depth),
          project(left, top, depth),
        ])}
      />
      <polygon
        fill={up}
        points={text([
          project(left, top, depth),
          project(right, top, depth),
          project(right, top, -depth),
          project(left, top, -depth),
        ])}
      />
    </>
  );
}

function Frame({ box, project, stroke }: { box: Box; project: Project; stroke: string }) {
  return (
    <polygon
      fill="none"
      stroke={stroke}
      strokeWidth={0.6}
      strokeDasharray="2 1.2"
      points={text([
        project(box.left, box.bottom, DEPTH / 2),
        project(box.right, box.bottom, DEPTH / 2),
        project(box.right, box.top, DEPTH / 2),
        project(box.left, box.top, DEPTH / 2),
      ])}
    />
  );
}

// The ground that stands still while the runners move.
function Course({ level, project }: { level: WorkshopLevel; project: Project }) {
  return level.solids.map(({ mesh }, index) => {
    const look = lookOfSolid(mesh);
    const middle = (mesh.left + mesh.right) / 2;
    const half = (mesh.right - mesh.left) * 0.4;

    return (
      <g key={index}>
        {look === "ground" && (
          <polygon
            fill="#8d6349"
            points={text([
              project(middle - half, mesh.bottom, 0),
              project(middle + half, mesh.bottom, 0),
              project(middle, mesh.bottom - 1.8, 0),
            ])}
          />
        )}
        <Solid box={mesh} colours={looks[look]} project={project} />
      </g>
    );
  });
}

function Robot({
  project,
  x,
  y,
  z,
  fill,
}: {
  project: Project;
  x: number;
  y: number;
  z: number;
  fill: string;
}) {
  const feet = project(x, y, z);
  const head = project(x, y + HEIGHT, z);
  const tall = feet.y - head.y;
  const wide = tall * 0.58;

  return (
    <g transform={`translate(${feet.x.toFixed(2)} ${feet.y.toFixed(2)})`}>
      <rect
        x={-wide / 2}
        y={-tall * 0.62}
        width={wide}
        height={tall * 0.5}
        rx={tall * 0.12}
        fill={fill}
      />
      <rect
        x={-wide * 0.4}
        y={-tall}
        width={wide * 0.8}
        height={tall * 0.42}
        rx={tall * 0.08}
        fill="#ffd991"
        stroke="#3a2c24"
        strokeWidth={tall * 0.05}
      />
      <circle cx={wide * 0.12} cy={-tall * 0.79} r={tall * 0.05} fill="#3a2c24" />
      <circle cx={wide * 0.3} cy={-tall * 0.79} r={tall * 0.05} fill="#3a2c24" />
      <circle cx={0} cy={-tall * 0.1} r={tall * 0.12} fill="#3a2c24" />
    </g>
  );
}

const seconds = () => (typeof performance === "undefined" ? 0 : performance.now() / 1000);

// The stage of World Workshop as a still drawing, or a moving one where there is no 3D but motion is
// welcome: the same level, runners and camera as the scene's (lib/games/workshop/view.ts).
export function WorkshopPicture({
  show,
  clock,
  isMoving,
  isDebug,
  selected,
  pieces,
  cursor,
  labels,
}: {
  show: Show;
  clock: RefObject<StageClock>;
  isMoving: boolean;
  isDebug: boolean;
  selected?: number;
  pieces?: readonly Piece[];
  cursor?: Cell;
  // The names over the runners, which follow them here as they do in the scene.
  labels?: RefObject<HTMLElement | null>;
}) {
  const { level, actors } = show;
  // What the clock said at the last picture. The scene reads it itself; a picture must render.
  const [now, setNow] = useState<{ stage: StageClock; at: number; x: number }>({
    stage: { t: 0, hold: 0, live: null },
    at: 0,
    x: level.start.x,
  });
  const follow = useRef(level.start.x);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const stage = clock.current;
      const { x } = momentOfStage(show, stage, 0);
      follow.current += (x - follow.current) * (isMoving ? 0.12 : 1);
      setNow({ stage: { ...stage }, at: seconds(), x: follow.current });
      if (isMoving) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [show, clock, isMoving]);

  const { stage, at, x } = now;
  const isLive = stage.live !== null;
  const still = level.width + 2 <= 18 || (show.isWhole === true && !isLive) ? 0 : x;
  const project = useMemo(
    () => projectorOf(watchPose(show, still, ASPECT, isLive)),
    [show, still, isLive],
  );
  const t = timeOfStage(stage);
  const lead = momentOfStage(show, stage, 0);
  const flag = flagOf(level);
  const top = project(flag.x, flag.top, 0);
  const foot = project(flag.x, flag.bottom, 0);
  const dots = useMemo(
    () =>
      actors.length > 3
        ? []
        : actors.flatMap(({ frames, lane, runner }) =>
            trailOf(frames).map((frame) => ({
              ...project(frame.x, frame.y + HEIGHT / 2, lane),
              fill: runnerPaints[runner],
            })),
          ),
    [actors, project],
  );

  useEffect(() => {
    const names = labels?.current?.children;
    if (!names) return;
    const places = actors.map((_, index) => momentOfStage(show, stage, index));
    actors.forEach(({ lane }, index) => {
      const name = names.item(index);
      const place = places.at(index);
      if (!(name instanceof HTMLElement) || !place) return;
      const point = project(place.x, place.y + 1.25, lane);
      name.style.left = `${String((point.x / WIDTH) * 100)}%`;
      name.style.top = `calc(${String((point.y / TALL) * 100)}% - ${String(stackOf(places, index) * 24)}px)`;
    });
  });

  const enemyTime = t > 0 ? t : at;
  const count = stage.live ? 1 : actors.length;

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(TALL)}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 size-full"
    >
      <Course level={level} project={project} />
      {(level.spikes ?? []).map((spike, index) => (
        <polygon
          key={index}
          fill="#e27f6d"
          points={text([
            project(spike.left, spike.bottom, 0),
            project((spike.left + spike.right) / 2, spike.top, 0),
            project(spike.right, spike.bottom, 0),
          ])}
        />
      ))}
      {level.plate && (
        <line
          stroke="#e27f6d"
          strokeWidth={1.6}
          x1={project(level.plate.left, 0, 0).x}
          x2={project(level.plate.right, 0, 0).x}
          y1={project(level.plate.left, level.start.y + 0.05, 0).y}
          y2={project(level.plate.right, level.start.y + 0.05, 0).y}
        />
      )}
      {level.exit ? (
        <Solid
          box={level.exit}
          colours={["#8fc7cb", "#58a7ae", "#3f858b"]}
          project={project}
          depth={0.15}
        />
      ) : (
        Number.isFinite(flag.x) && (
          <g>
            <line
              x1={foot.x}
              y1={foot.y}
              x2={top.x}
              y2={top.y}
              stroke="#fbf0dc"
              strokeWidth={0.9}
            />
            <polygon
              fill="#e27f6d"
              points={text([
                top,
                { x: top.x + (foot.y - top.y) * 0.55, y: top.y + (foot.y - top.y) * 0.17 },
                { x: top.x, y: top.y + (foot.y - top.y) * 0.36 },
              ])}
            />
          </g>
        )
      )}
      {dots.map((spot, index) => (
        <circle key={index} cx={spot.x} cy={spot.y} r={0.45} fill={spot.fill} />
      ))}
      {(level.coins ?? []).map((coin, index) => {
        const isTaken = stage.live
          ? stage.live.state.taken.has(index)
          : (actors[0]?.coins?.some((taken) => taken.index === index && taken.t <= t) ?? false);
        if (isTaken) return null;
        const spot = project(coin.x, coin.y, 0);
        const size = project(coin.x + 0.25, coin.y, 0).x - spot.x;

        return (
          <circle
            key={index}
            cx={spot.x}
            cy={spot.y}
            r={size}
            fill="#f2b65a"
            stroke="#ffe0a0"
            strokeWidth={size * 0.3}
          />
        );
      })}
      {(pieces ?? [])
        .filter(({ kind }) => kind === "lamp" || kind === "camera")
        .map(({ kind, column, row }) => {
          const spot = project(column + 0.5, row + 0.7, -0.3);
          const base = project(column + 0.5, row, -0.3);

          return (
            <g key={`${String(column)}:${String(row)}`}>
              <line
                x1={base.x}
                y1={base.y}
                x2={spot.x}
                y2={spot.y}
                stroke="#c99a63"
                strokeWidth={0.7}
              />
              <circle
                cx={spot.x}
                cy={spot.y}
                r={1}
                fill={kind === "lamp" ? "#ffd991" : "#3a2c24"}
              />
            </g>
          );
        })}
      {(level.crates ?? []).map((crate, index) => {
        const moved = (stage.live?.state.crates ?? lead.crates)?.[index];
        const left = moved?.x ?? crate.x;
        const bottom = moved?.y ?? crate.y ?? level.start.y;

        return (
          <Solid
            key={index}
            box={{ left, right: left + crate.size, bottom, top: bottom + crate.size }}
            colours={["#ecca99", "#dcb17a", "#b98a56"]}
            project={project}
            depth={crate.size / 2}
          />
        );
      })}
      {(level.enemies ?? []).map((enemy, index) => {
        const spot = project(enemyAt(enemy, show.enemySpeed, enemyTime), enemy.y + 0.28, 0);

        return <circle key={index} cx={spot.x} cy={spot.y} r={1.6} fill="#8c4a3c" />;
      })}
      {actors.slice(0, count).map(({ runner, lane }, index) => {
        const moment = momentOfStage(show, stage, index);

        return (
          <Robot
            key={index}
            project={project}
            x={moment.x}
            y={moment.y}
            z={stage.live ? 0 : lane}
            fill={runnerPaints[stage.live ? "hero" : runner]}
          />
        );
      })}
      {isDebug && (
        <>
          {level.solids.map((solid, index) => (
            <Frame
              key={index}
              box={colliderOf(solid)}
              project={project}
              stroke={index === selected ? "#c2492f" : "#2f7f88"}
            />
          ))}
          <Frame
            box={{
              left: lead.x - HALF_WIDTH,
              right: lead.x + HALF_WIDTH,
              bottom: lead.y,
              top: lead.y + HEIGHT,
            }}
            project={project}
            stroke="#c2492f"
          />
        </>
      )}
      {cursor && (
        <Frame
          box={{
            left: cursor.column,
            right: cursor.column + 1,
            bottom: cursor.row,
            top: cursor.row + 1,
          }}
          project={project}
          stroke="#c96f4a"
        />
      )}
    </svg>
  );
}

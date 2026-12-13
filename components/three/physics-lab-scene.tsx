"use client";

import { Canvas, type CanvasProps, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { BufferGeometry, DoubleSide, Line, LineDashedMaterial, Shape, Vector3 } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { islandColors, neutrals, palette } from "@/lib/design-tokens";
import { type Course, HALF_WIDTH, HEIGHT, type Run } from "@/lib/games/game-dev/physics";
import {
  DEPTH,
  METRES_WIDE,
  ROBOT_DEPTH,
  camera,
  frameAt,
  marksOf,
  pathOf,
} from "@/lib/games/game-dev/view";

// Physics Lab's course in 3D: the same course, run and moment as the still picture
// (components/games/game-dev/lab.tsx), through the same camera (lib/games/game-dev/view.ts), so the
// scene takes over from the picture without a jump. The canvas is clear: the page's own background
// shows through, in either theme.

const paint = islandColors["game-dev"];
const BELOW = -2;
const LID = 0.12;
const lens = camera();

// Keeps the camera's zoom at the canvas's pixels a metre, so the course fills its width.
function Lens() {
  const view = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const { target, up } = lens;

  useLayoutEffect(() => {
    assign(view, { zoom: width / METRES_WIDE });
    view.up.set(...up);
    view.lookAt(...target);
    view.updateProjectionMatrix();
  }, [view, width, target, up]);

  return null;
}

function Block({
  left,
  right,
  bottom,
  top,
  side,
  lid,
}: {
  left: number;
  right: number;
  bottom: number;
  top: number;
  side: string;
  lid: string;
}) {
  const width = right - left;
  const middle = (left + right) / 2;

  return (
    <group>
      <mesh position={[middle, (bottom + top - LID) / 2, 0]}>
        <boxGeometry args={[width, top - bottom - LID, DEPTH * 2]} />
        <meshStandardMaterial color={side} flatShading />
      </mesh>
      <mesh position={[middle, top - LID / 2, 0]}>
        <boxGeometry args={[width, LID, DEPTH * 2]} />
        <meshStandardMaterial color={lid} flatShading />
      </mesh>
    </group>
  );
}

function Flag({ course }: { course: Course }) {
  const { goal } = course;
  const platform = course.platforms.at(goal.platform);
  const pennant = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(0, 0);
    shape.lineTo(0.66, -0.23);
    shape.lineTo(0, -0.46);
    shape.closePath();

    return shape;
  }, []);
  if (!platform) return null;
  const middle = (goal.left + goal.right) / 2;

  return (
    <group>
      <mesh position={[middle, platform.top + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[goal.right - goal.left, DEPTH * 2]} />
        <meshStandardMaterial color={palette.success} transparent opacity={0.7} />
      </mesh>
      <mesh position={[middle, platform.top + 0.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
        <meshStandardMaterial color={neutrals.foreground} />
      </mesh>
      <mesh position={[middle, platform.top + 1.6, 0]}>
        <shapeGeometry args={[pennant]} />
        <meshStandardMaterial color={palette.warning} side={DoubleSide} />
      </mesh>
    </group>
  );
}

// The robots of a stage that runs at several rates, by rate, as in the picture.
const robotColors: Readonly<Record<number, string>> = {
  30: islandColors.ai.top,
  60: palette.primary,
  120: islandColors.backend.top,
};

function Robot({ x, y, rate }: { x: number; y: number; rate: number }) {
  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, HEIGHT / 2, 0]}>
        <boxGeometry args={[HALF_WIDTH * 2, HEIGHT, ROBOT_DEPTH * 2]} />
        <meshStandardMaterial color={robotColors[rate] ?? palette.primary} flatShading />
      </mesh>
      {[-0.12, 0.12].map((offset) => (
        <mesh key={offset} position={[offset, 0.58, ROBOT_DEPTH + 0.01]}>
          <boxGeometry args={[0.08, 0.2, 0.02]} />
          <meshStandardMaterial color={neutrals.background} />
        </mesh>
      ))}
    </group>
  );
}

// A dashed line, thrown away with the component.
function Dashed({ points, opacity }: { points: readonly Vector3[]; opacity: number }) {
  const line = useMemo(() => {
    const geometry = new BufferGeometry().setFromPoints([...points]);
    const material = new LineDashedMaterial({
      color: neutrals.foreground,
      dashSize: 0.14,
      gapSize: 0.14,
      transparent: true,
      opacity,
    });
    const created = new Line(geometry, material);
    created.computeLineDistances();

    return created;
  }, [points, opacity]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      line.material.dispose();
    },
    [line],
  );

  return <primitive object={line} />;
}

// Where the robot jumps and where it lets go: a line across the platform.
function Mark({ x, top }: { x: number; top: number }) {
  const points = useMemo(
    () => [new Vector3(x, top + 0.01, DEPTH), new Vector3(x, top + 0.01, -DEPTH)],
    [x, top],
  );

  return <Dashed points={points} opacity={0.7} />;
}

// The path of the run, dashed.
function Path({ run }: { run: Run }) {
  const points = useMemo(() => pathOf(run).map((point) => new Vector3(point.x, point.y, 0)), [run]);

  return <Dashed points={points} opacity={0.6} />;
}

export type PhysicsLabSceneProps = {
  course: Course;
  runs: readonly Run[];
  time: number;
  frameloop: NonNullable<CanvasProps["frameloop"]>;
  onReady: () => void;
};

export function PhysicsLabScene({ course, runs, time, frameloop, onReady }: PhysicsLabSceneProps) {
  const { position } = lens;
  // The beams in the page's ink, as the picture draws them: the night's bone, or by day the night's
  // page, which is the day's lapis ink to the eye. The canvas is clear over `muted`.
  const beamInk = useThemeMode() === "light" ? neutrals.background : neutrals.foreground;
  const robots =
    runs.length === 0
      ? [{ ...course.start, rate: 60 }]
      : runs.map((run) => ({ ...frameAt(run, time), rate: run.rate }));

  return (
    <Canvas
      orthographic
      frameloop={frameloop}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [...position], near: 1, far: 100, zoom: 30 }}
      onCreated={() => {
        onReady();
      }}
      style={{ pointerEvents: "none" }}
    >
      <Lens />
      <ambientLight intensity={1.4} />
      <directionalLight position={[4, 12, 9]} intensity={2.2} />
      {course.platforms.map((platform) => (
        <Block
          key={platform.left}
          left={platform.left}
          right={platform.right}
          bottom={BELOW}
          top={platform.top}
          side={paint.side}
          lid={paint.top}
        />
      ))}
      {course.beams.map((beam) => (
        <Block
          key={beam.left}
          left={beam.left}
          right={beam.right}
          bottom={beam.bottom}
          top={beam.top}
          side={beamInk}
          lid={beamInk}
        />
      ))}
      <Flag course={course} />
      {marksOf(course).map((mark) => (
        <Mark key={mark.x} x={mark.x} top={mark.top} />
      ))}
      {runs.map((run) => (
        <Path key={run.rate} run={run} />
      ))}
      {robots.map((robot) => (
        <Robot key={robot.rate} x={robot.x} y={robot.y} rate={robot.rate} />
      ))}
    </Canvas>
  );
}

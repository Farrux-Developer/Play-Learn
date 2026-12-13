import { physicsStages } from "@/content/games/game-dev";
import type { Course, Run } from "@/lib/games/game-dev/physics";
import {
  DEPTH,
  type Point,
  boxFaces,
  frameAt,
  marksOf,
  pathOf,
  points,
  project,
  robotFaces,
} from "@/lib/games/game-dev/view";

// The lab's course, seen from the side and a little above, in the 480 by 270 units of every game's
// stage: the platforms, the beam, the flag on the goal, the marks where the robot jumps and brakes,
// the path of the last run and the robot where it is `time` seconds into it. Pure, so the server
// draws it as the game's still picture, and the 3D scene, which takes over once it may start, sees
// the course through the same camera. Decoration: the stage says in words what it shows.

// The platforms reach below the picture.
const BELOW = -2;

function Box({
  left,
  right,
  bottom,
  top,
  depth = DEPTH,
  front,
  lid,
}: {
  left: number;
  right: number;
  bottom: number;
  top: number;
  depth?: number;
  front: string;
  lid: string;
}) {
  const faces = boxFaces(left, right, bottom, top, depth);

  return (
    <g>
      <polygon points={points(faces.top)} className={lid} />
      <polygon points={points(faces.front)} className={front} />
    </g>
  );
}

// A line across the top of a platform, at `x`.
function Mark({ x, top }: { x: number; top: number }) {
  const [x1, y1] = project(x, top, DEPTH);
  const [x2, y2] = project(x, top, -DEPTH);

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      className="stroke-foreground/70"
      strokeWidth="2"
      strokeDasharray="3 3"
    />
  );
}

function Flag({ course }: { course: Course }) {
  const { goal } = course;
  const platform = course.platforms.at(goal.platform);
  if (!platform) return null;
  const strip = boxFaces(goal.left, goal.right, platform.top, platform.top, DEPTH).top;
  const middle = (goal.left + goal.right) / 2;
  const [baseX, baseY] = project(middle, platform.top, 0);
  const [, tipY] = project(middle, platform.top + 1.6, 0);

  return (
    <g>
      <polygon points={points(strip)} className="fill-success/60" />
      <line
        x1={baseX}
        y1={baseY}
        x2={baseX}
        y2={tipY}
        className="stroke-foreground"
        strokeWidth="2"
      />
      <polygon
        points={points([
          [baseX, tipY],
          [baseX + 20, tipY + 7],
          [baseX, tipY + 14],
        ])}
        className="fill-warning"
      />
    </g>
  );
}

// The robots of a stage that runs at several rates, by rate: lapis, the key, terracotta. Each reads
// at 3:1 on `muted` in both themes.
const ROBOT_FILLS: Readonly<Record<number, { front: string; top: string }>> = {
  30: { front: "fill-island-ai", top: "fill-island-ai/70" },
  60: { front: "fill-primary", top: "fill-primary/70" },
  120: { front: "fill-island-backend", top: "fill-island-backend/70" },
};
const DEFAULT_FILL = { front: "fill-primary", top: "fill-primary/70" };

function Robot({ x, y, rate }: { x: number; y: number; rate: number }) {
  const fill = ROBOT_FILLS[rate] ?? DEFAULT_FILL;
  const faces = robotFaces(x, y);
  const eye = (offset: number): Point[] => {
    const [cx, cy] = project(x + offset, y + 0.58, 0.3);

    return [
      [cx - 2.5, cy - 3],
      [cx + 2.5, cy - 3],
      [cx + 2.5, cy + 3],
      [cx - 2.5, cy + 3],
    ];
  };

  return (
    <g>
      <polygon points={points(faces.top)} className={fill.top} />
      <polygon points={points(faces.front)} className={fill.front} />
      <polygon points={points(eye(-0.12))} className="fill-background" />
      <polygon points={points(eye(0.12))} className="fill-background" />
    </g>
  );
}

export type LabProps = {
  course: Course;
  // The runs to show, one robot each; none before the first run.
  runs: readonly Run[];
  // The moment of the run to show, in seconds.
  time: number;
};

export function Lab({ course, runs, time }: LabProps) {
  const robots =
    runs.length === 0
      ? [{ ...course.start, rate: 60 }]
      : runs.map((run) => ({ ...frameAt(run, time), rate: run.rate }));
  const paths = runs.map((run) => pathOf(run).map((point) => project(point.x, point.y, 0)));

  return (
    <svg viewBox="0 0 480 270" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width="480" height="270" className="fill-muted" />
      {course.platforms.map((platform) => (
        <Box
          key={platform.left}
          left={platform.left}
          right={platform.right}
          bottom={BELOW}
          top={platform.top}
          front="fill-island-game-dev-side"
          lid="fill-island-game-dev"
        />
      ))}
      <Flag course={course} />
      {marksOf(course).map((mark) => (
        <Mark key={mark.x} x={mark.x} top={mark.top} />
      ))}
      {paths.map((path, index) => (
        <polyline
          key={index}
          points={points(path)}
          fill="none"
          className="stroke-foreground/60"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      ))}
      {robots.map((robot) => (
        <Robot key={robot.rate} x={robot.x} y={robot.y} rate={robot.rate} />
      ))}
      {course.beams.map((beam) => (
        <Box
          key={beam.left}
          left={beam.left}
          right={beam.right}
          bottom={beam.bottom}
          top={beam.top}
          front="fill-foreground"
          lid="fill-foreground/70"
        />
      ))}
    </svg>
  );
}

// The game's still picture: the first stage's course before any run.
export function LabPicture() {
  const [first] = physicsStages;

  return <Lab course={first.course} runs={[]} time={0} />;
}

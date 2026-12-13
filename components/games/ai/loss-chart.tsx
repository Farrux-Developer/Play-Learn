// The loss along a training run: on the examples, and on new fruit when the stage has them, with
// the goal's line when the goal is a loss. Decoration: the stage says the numbers in words.

const WIDTH = 480;
const HEIGHT = 120;
const PAD = 8;

function points(curve: readonly number[], top: number): string {
  const last = Math.max(1, curve.length - 1);

  return curve
    .map((value, index) => {
      const x = PAD + (index / last) * (WIDTH - 2 * PAD);
      const y = PAD + (1 - Math.min(value, top) / top) * (HEIGHT - 2 * PAD);

      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

type LossChartProps = {
  train: readonly number[];
  check?: readonly number[];
  goal?: number;
};

export function LossChart({ train, check = [], goal }: LossChartProps) {
  // The scale fits the highest loss, but never squeezes a small loss into a flat line.
  const top = Math.max(0.8, ...train, ...check);
  const goalY = goal === undefined ? null : PAD + (1 - goal / top) * (HEIGHT - 2 * PAD);

  return (
    <svg
      viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
      aria-hidden="true"
      className="h-auto w-full rounded-tile border bg-background"
    >
      {goalY !== null && (
        <line
          x1={PAD}
          x2={WIDTH - PAD}
          y1={goalY}
          y2={goalY}
          className="stroke-success"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />
      )}
      {check.length > 1 && (
        <polyline
          points={points(check, top)}
          fill="none"
          className="stroke-warning"
          strokeWidth="2.5"
          strokeDasharray="7 4"
          strokeLinejoin="round"
        />
      )}
      {train.length > 1 && (
        <polyline
          points={points(train, top)}
          fill="none"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

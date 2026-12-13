import { useTranslations } from "next-intl";

// The loss along a training: on the examples, and on new berries when the mission has them, with
// the goal's line when the goal is a loss. The words under it say which line is which.

const WIDTH = 480;
const HEIGHT = 110;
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
  const t = useTranslations("Game.forest.chart");
  // The scale fits the highest loss, but never squeezes a small loss into a flat line.
  const top = Math.max(0.8, ...train.slice(1), ...check.slice(1));
  const goalY = goal === undefined ? null : PAD + (1 - goal / top) * (HEIGHT - 2 * PAD);

  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-sm font-medium">{t("title")}</figcaption>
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
        <polyline
          points={points(train, top)}
          fill="none"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <p className="text-sm text-muted-foreground">
        {t("train")}
        {check.length > 1 && ` ${t("check")}`}
      </p>
    </figure>
  );
}

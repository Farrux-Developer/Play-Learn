import { useTranslations } from "next-intl";
import type { Weights } from "@/lib/games/forest/network";

// "Look inside a creature": its network as it stands, the inputs on the left, the hidden neurons in
// the middle, the answer on the right. A line is a weight: the thicker, the more it counts; solid
// for one that speaks for eating, dashed for one that speaks against.

const WIDTH = 320;
const HEIGHT = 190;

const column = (count: number, x: number) =>
  Array.from({ length: count }, (_, index) => ({ x, y: (HEIGHT * (index + 1)) / (count + 1) }));

export function Brain({ weights, inputs }: { weights: Weights; inputs: readonly string[] }) {
  const t = useTranslations("Game.forest");
  const seen = column(inputs.length, 96);
  const hidden = column(weights.hidden.length, 200);
  const answers = column(weights.output.length, 290);
  const last = hidden.length === 0 ? seen : hidden;
  const links = [
    ...weights.hidden.flatMap((row, to) =>
      seen.map((from, index) => ({ from, to: hidden[to], weight: row[index] ?? 0 })),
    ),
    ...weights.output.flatMap((row, to) =>
      last.map((from, index) => ({ from, to: answers[to], weight: row[index] ?? 0 })),
    ),
  ];
  const heaviest = Math.max(0.5, ...links.map(({ weight }) => Math.abs(weight)));

  return (
    <details className="rounded-tile border">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">
        {t("peek")}
      </summary>
      <svg
        role="img"
        aria-label={t("peekTitle")}
        viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
        className="h-auto w-full border-t"
      >
        {links.map(({ from, to, weight }, index) => (
          <line
            key={index}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            className={weight >= 0 ? "stroke-island-backend" : "stroke-island-ai"}
            strokeWidth={0.6 + (Math.abs(weight) / heaviest) * 5}
            strokeDasharray={weight >= 0 ? undefined : "6 4"}
          />
        ))}
        {[...seen, ...hidden, ...answers].map(({ x, y }, index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r="8"
            className="fill-card stroke-wood"
            strokeWidth="2.5"
          />
        ))}
        {inputs.map((name, index) => (
          <text
            key={name}
            x="80"
            y={(seen[index]?.y ?? 0) + 4}
            textAnchor="end"
            className="fill-foreground text-xs"
          >
            {name}
          </text>
        ))}
      </svg>
    </details>
  );
}

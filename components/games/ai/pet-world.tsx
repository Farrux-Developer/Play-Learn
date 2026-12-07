import { aiStages } from "@/content/games/ai";
import { neuronWeights } from "@/lib/games/ai/judge";
import { type Fruit, type Weights, predict } from "@/lib/games/ai/network";

// The world of Neuro-Pet Trainer, in the 480 by 270 units of every game's stage: on the left the
// plot of fruit over the pet's opinion of every point, on the right its brain and the pet itself.
// Pure, so the server draws it as the stage's still picture and the stage redraws it as the pet
// learns. Decoration: the stage says in words what it shows.

const PLOT = { left: 12, top: 12, size: 246 };
const CELLS = 24;
const CELL = PLOT.size / CELLS;
// How strongly the shading shows the pet's certainty.
const SHADE = 0.5;

const px = (x: number) => PLOT.left + ((x + 1) / 2) * PLOT.size;
const py = (y: number) => PLOT.top + PLOT.size - ((y + 1) / 2) * PLOT.size;

function OpinionMap({ weights }: { weights: Weights }) {
  const cells = [];
  for (let row = 0; row < CELLS; row++) {
    for (let column = 0; column < CELLS; column++) {
      const x = -1 + ((column + 0.5) / CELLS) * 2;
      const y = 1 - ((row + 0.5) / CELLS) * 2;
      const p = predict(weights, x, y);
      cells.push(
        <rect
          key={`${String(row)}-${String(column)}`}
          x={PLOT.left + column * CELL}
          y={PLOT.top + row * CELL}
          width={CELL + 0.5}
          height={CELL + 0.5}
          className={p > 0.5 ? "fill-warning" : "fill-success"}
          fillOpacity={Math.abs(p - 0.5) * 2 * SHADE}
        />,
      );
    }
  }

  return <g>{cells}</g>;
}

function Fruits({ weights, fruit }: { weights: Weights; fruit: readonly Fruit[] }) {
  return (
    <g>
      {fruit.map(({ x, y, ripe }, index) => {
        const isWrong = (predict(weights, x, y) > 0.5 ? 1 : 0) !== ripe;

        return (
          <g key={index} data-wrong={isWrong || undefined}>
            {isWrong && (
              <circle
                cx={px(x)}
                cy={py(y)}
                r="10"
                fill="none"
                className="stroke-foreground"
                strokeWidth="2.5"
              />
            )}
            <circle
              cx={px(x)}
              cy={py(y)}
              r="6"
              className={`${ripe === 1 ? "fill-warning" : "fill-success"} stroke-background`}
              strokeWidth="1.5"
            />
          </g>
        );
      })}
    </g>
  );
}

// Fruit the pet never trained on: hollow, in the colour of what they really are.
function NewFruit({ fruit }: { fruit: readonly Fruit[] }) {
  return (
    <g>
      {fruit.map(({ x, y, ripe }, index) => (
        <circle
          key={index}
          cx={px(x)}
          cy={py(y)}
          r="3.5"
          fill="none"
          className={ripe === 1 ? "stroke-warning" : "stroke-success"}
          strokeWidth="1.5"
        />
      ))}
    </g>
  );
}

const BRAIN = { inputX: 300, hiddenX: 378, outputX: 456, top: 14, bottom: 150 };

// Lines are weights: thicker is stronger, solid adds and dashed takes away.
function Edge({
  from,
  to,
  weight,
}: {
  from: [number, number];
  to: [number, number];
  weight: number;
}) {
  return (
    <line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      className={weight >= 0 ? "stroke-primary" : "stroke-secondary"}
      strokeWidth={0.6 + Math.min(4, Math.abs(weight) * 1.1)}
      strokeDasharray={weight >= 0 ? undefined : "4 3"}
      strokeLinecap="round"
    />
  );
}

function Brain({ weights }: { weights: Weights }) {
  const middle = (BRAIN.top + BRAIN.bottom) / 2;
  const inputs: [number, number][] = [
    [BRAIN.inputX, middle - 36],
    [BRAIN.inputX, middle + 36],
  ];
  const output: [number, number] = [BRAIN.outputX, middle];
  const count = weights.hidden.length;
  const gap = count > 1 ? Math.min(30, (BRAIN.bottom - BRAIN.top) / (count - 1)) : 0;
  const hidden = weights.hidden.map((_, index): [number, number] => [
    BRAIN.hiddenX,
    middle + (index - (count - 1) / 2) * gap,
  ]);
  const radius = count > 8 ? 4 : 6;

  return (
    <g>
      {count === 0
        ? inputs.map((input, index) => (
            <Edge key={index} from={input} to={output} weight={weights.output[index] ?? 0} />
          ))
        : weights.hidden.map(([wx, wy], j) => {
            const node = hidden[j] ?? output;

            return (
              <g key={j}>
                <Edge from={inputs[0] ?? node} to={node} weight={wx} />
                <Edge from={inputs[1] ?? node} to={node} weight={wy} />
                <Edge from={node} to={output} weight={weights.output[j] ?? 0} />
              </g>
            );
          })}
      {inputs.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r="8"
          className={`${index === 0 ? "fill-warning" : "fill-island-ai"} stroke-foreground/60`}
          strokeWidth="1.5"
        />
      ))}
      {hidden.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={radius}
          className="fill-card stroke-foreground/60"
          strokeWidth="1.5"
        />
      ))}
      <circle
        cx={output[0]}
        cy={output[1]}
        r="9"
        className="fill-card stroke-foreground"
        strokeWidth="2"
      />
    </g>
  );
}

// The pet: a round little creature whose smile follows how many examples it judges right.
function Pet({ mood }: { mood: number }) {
  const curve = 12 * (mood * 2 - 1);

  return (
    <g transform="translate(378 220)">
      <path d="M-4 -34 Q0 -46 6 -50" className="stroke-foreground/60" strokeWidth="2" fill="none" />
      <circle cx="7" cy="-51" r="4" className="fill-warning" />
      <ellipse
        cx="0"
        cy="0"
        rx="40"
        ry="32"
        className="fill-island-ai stroke-foreground/60"
        strokeWidth="2"
      />
      <circle cx="-13" cy="-6" r="5" className="fill-background" />
      <circle cx="13" cy="-6" r="5" className="fill-background" />
      <path
        d={`M-12 12 Q0 ${String(12 + curve)} 12 12`}
        className="stroke-background"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

export type PetWorldProps = {
  weights: Weights;
  fruit: readonly Fruit[];
  check?: readonly Fruit[];
};

export function PetWorld({ weights, fruit, check = [] }: PetWorldProps) {
  const right = fruit.filter(({ x, y, ripe }) => (predict(weights, x, y) > 0.5 ? 1 : 0) === ripe);
  const mood = fruit.length === 0 ? 0.5 : right.length / fruit.length;

  return (
    <svg viewBox="0 0 480 270" aria-hidden="true" className="absolute inset-0 size-full">
      <rect width="480" height="270" className="fill-muted" />
      <rect
        x={PLOT.left}
        y={PLOT.top}
        width={PLOT.size}
        height={PLOT.size}
        rx="6"
        className="fill-background stroke-border"
      />
      <OpinionMap weights={weights} />
      <NewFruit fruit={check} />
      <Fruits weights={weights} fruit={fruit} />
      <Brain weights={weights} />
      <Pet mood={mood} />
    </svg>
  );
}

// The game's still picture: the first stage as it starts, the pet's single neuron untouched.
export function PetPicture() {
  const [first] = aiStages;

  return <PetWorld weights={neuronWeights(first.starter)} fruit={first.fruit} />;
}

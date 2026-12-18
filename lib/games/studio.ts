// With a single prototype per habitat, colour seems to predict the habitat.
// Later specimens break that correlation. The nearest neighbour is selected
// from the player's labelled examples only. No answer key enters prediction.
export type Creature = { hue: number; ears: number };
type Nest = "sun" | "moon";
type Sample = Creature & { nest: Nest };
export type Feature = "both" | "ears" | "colour";

export const creatures: Creature[] = [
  { hue: 188, ears: 0.1 },
  { hue: 326, ears: 0.95 },
  { hue: 190, ears: 0.9 },
  { hue: 315, ears: 0.15 },
  { hue: 204, ears: 0.8 },
  { hue: 297, ears: 0.2 },
  { hue: 310, ears: 0.84 },
  { hue: 175, ears: 0.18 },
];

export function homeOf({ ears }: Creature): Nest {
  return ears < 0.5 ? "sun" : "moon";
}

export function nearest(
  training: readonly Sample[],
  test: Creature,
  feature: Feature,
): Sample | undefined {
  let best = Infinity;
  let match: Sample | undefined;
  for (const example of training) {
    const colour = feature === "ears" ? 0 : (test.hue - example.hue) / 100;
    const shape = feature === "colour" ? 0 : test.ears - example.ears;
    const distance = colour * colour + shape * shape;
    if (distance < best) {
      best = distance;
      match = example;
    }
  }
  return match;
}

export const habitats: Nest[] = ["sun", "moon"];
export const paints = ["#60edfa", "#ffad68", "#d3acff"];
export const corners = [0, 12, 32];
export const blueprint = [
  { blocks: ["<p>", "<h1>", "<small>"], correct: 1 },
  { blocks: ["<button>", "<img>", "<br>"], correct: 0 },
  { blocks: paints, correct: null },
  { blocks: ["left", "right", "center"], correct: 2 },
  { blocks: corners.map((n) => String(n) + "px"), correct: null },
  { blocks: ["scroll", "click", "resize"], correct: 1 },
] as const;

export function fits(step: number, choice: number) {
  if (step < 0) return false;
  const plan = blueprint.at(step);
  return (
    !!plan && Boolean(plan.blocks[choice]) && (plan.correct === null || plan.correct === choice)
  );
}

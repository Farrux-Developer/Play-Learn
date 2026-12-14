// "Code under the hood" of Neuro-Forest: the JavaScript that does what the learner set with the
// sliders, the totems and the baskets. It is the engine of lib/games/forest/ told briefly, and the
// same in every language, so it holds no comments. Pure.

import type { ForestMission } from "@/content/forest-schema";
import type { ForestAnswer } from "@/lib/games/forest/source";

const lines = (...text: string[]) => text.join("\n");
const point = ({ hue, spots }: { hue: number; spots: number }) =>
  `{ hue: ${String(hue)}, spots: ${String(spots)} }`;

export function hoodOf(mission: ForestMission, answer: ForestAnswer): string {
  switch (answer.kind) {
    case "label": {
      const count = (basket: 0 | 1) => answer.labels.filter((label) => label === basket).length;

      return lines(
        "const examples = berries.map((berry, i) => ({",
        "  input: [berry.hue, berry.spots],",
        '  label: baskets[i] === "edible" ? 1 : 0,',
        "}));",
        "",
        `examples.filter((e) => e.label === 1).length; // ${String(count(1))}`,
        `examples.filter((e) => e.label === 0).length; // ${String(count(0))}`,
      );
    }
    case "centroid":
      return lines(
        `const edible = ${point(answer.totems.edible)};`,
        `const poisonous = ${point(answer.totems.poisonous)};`,
        "",
        "function wouldEat(berry) {",
        "  return distance(berry, edible) < distance(berry, poisonous);",
        "}",
      );
    case "knn":
      return lines(
        `const k = ${String(answer.k)};`,
        "",
        "function wouldEat(berry) {",
        "  const nearest = known",
        "    .toSorted((a, b) => distance(a, berry) - distance(b, berry))",
        "    .slice(0, k);",
        "  const votes = nearest.filter((b) => b.edible).length;",
        "  return votes > k / 2;",
        "}",
      );
    case "line":
      return lines(
        `const w = ${String(answer.line.w)};`,
        `const b = ${String(answer.line.b)};`,
        "",
        "const height = (age) => w * age + b;",
      );
    case "descent":
      return lines(
        `const learningRate = ${String(answer.rate)};`,
        "let w = 0;",
        "let b = 0;",
        "",
        `for (let step = 0; step < ${mission.kind === "descent" ? String(mission.epochs) : "40"}; step++) {`,
        "  const slope = gradient(fireflies, w, b);",
        "  w -= learningRate * slope.w;",
        "  b -= learningRate * slope.b;",
        "}",
      );
    case "neuron": {
      const { hue, spots, bias } = answer.neuron;

      return lines(
        "function wouldEat(berry) {",
        `  const sum = ${String(hue)} * berry.hue + ${String(spots)} * berry.spots + ${String(bias)};`,
        "  return sigmoid(sum) > 0.5;",
        "}",
      );
    }
    case "train": {
      const { hidden, rate, epochs } = answer.settings;

      return lines(
        `const brain = createNetwork({ inputs: 2, hidden: ${String(hidden)} });`,
        "",
        `for (let epoch = 0; epoch < ${String(epochs)}; epoch++) {`,
        "  const slopes = backpropagate(brain, examples);",
        `  brain.move(slopes, -${String(rate)});`,
        "}",
      );
    }
    case "features":
      return lines(
        `const seen = [${answer.features.map((feature) => `"${feature}"`).join(", ")}];`,
        "",
        "const examples = berries.map((berry) => ({",
        "  input: seen.map((feature) => berry[feature]),",
        "  label: berry.edible,",
        "}));",
      );
    case "gather":
      return lines(
        `const visited = [${answer.groves.map((grove) => String(grove + 1)).join(", ")}];`,
        "const examples = visited.flatMap((grove) => berriesOf(grove));",
        "",
        "train(brain, examples);",
      );
    case "fairness": {
      const sample = mission.kind === "fairness" ? mission.sample : 40;

      return lines(
        "const examples = [",
        `  ...blueMoss.slice(0, ${String(sample - answer.red)}),`,
        `  ...redMoss.slice(0, ${String(answer.red)}),`,
        "];",
        "",
        "train(brain, examples);",
      );
    }
    case "oracle": {
      const { hidden, rate, epochs } = answer.settings;
      const sorted = answer.intents.filter((intent) => intent !== null).length;

      return lines(
        `const sorted = cards.filter((card) => card.intent); // ${String(sorted)}`,
        "const examples = sorted.map((card) => ({",
        "  input: bagOfWords(card.text, vocabulary),",
        "  label: intents.indexOf(card.intent),",
        "}));",
        "",
        `train(brain, examples, { hidden: ${String(hidden)}, rate: ${String(rate)}, epochs: ${String(epochs)} });`,
        "const reply = replies[surest(brain.ask(question))];",
      );
    }
    // The learner writes `mse` itself: this is the training that calls it.
    case "code":
      return lines(
        'import { mse } from "./loss.js";',
        "",
        "let best = { w: 0, b: 0 };",
        "",
        "for (const line of candidates) {",
        "  const isCloser = mse(points, line.w, line.b) < mse(points, best.w, best.b);",
        "  if (isCloser) best = line;",
        "}",
      );
  }
}

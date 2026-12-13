// The creatures' brain in Neuro-Forest: a real, small neural network and the gradient descent that
// trains it. Generalised from Neuro-Pet's (lib/games/ai/network.ts): any number of inputs (a
// berry's hue and spots, its size and smell, or the words of a phrase), an optional hidden layer of
// 0 to 16 tanh neurons, and either one sigmoid neuron for two classes (edible or poisonous) or one
// softmax neuron per class for more (the Oracle Tree's four intents). Cross-entropy, full-batch
// gradient descent from seeded weights, so a training is the same on every device.
//
// With two inputs and two classes it is Neuro-Pet's network step for step: the same starting
// weights, the same sums in the same order, so the measured numbers of its stages carry over to the
// forest's missions 8 to 12. Pure: Node tests it, and the forest's worker runs it as it is.

import { mulberry32 } from "@/lib/games/forest/random";

// One example: what the creature sees (numbers from about -1 to 1), and its class, from 0. With
// two classes 1 is the one the sigmoid neuron answers for: an edible berry.
export type Example = { input: readonly number[]; label: number };

// The weights, one row per neuron: its input weights, then its bias. `hidden[j]` reads the inputs;
// `output[k]` reads the hidden neurons, or the inputs when there is no hidden layer. Two classes
// have one output neuron, more have one per class.
export type Weights = {
  hidden: readonly (readonly number[])[];
  output: readonly (readonly number[])[];
};

// What the learner sets.
export type Settings = {
  // Neurons in the hidden layer, 0 for none.
  hidden: number;
  // How far each step of gradient descent moves the weights.
  rate: number;
  // How many steps, each over every training example.
  epochs: number;
};

// What the data asks of the network: how many numbers an example has, and how many classes.
export type Shape = { inputs: number; classes: number };

export const MAX_HIDDEN = 16;
export const MAX_EPOCHS = 5000;

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

const outputCount = (classes: number) => (classes <= 2 ? 1 : classes);

// The starting weights: small, and the same for the same shape and number of hidden neurons.
export function initialWeights(shape: Shape, hidden: number, seed = 7): Weights {
  const next = mulberry32(seed + hidden * 101);
  const small = (scale: number) => (next() * 2 - 1) * scale;
  const row = (count: number, scale: number, bias: () => number) => {
    const weights = Array.from({ length: count }, () => small(scale));
    weights.push(bias());

    return weights;
  };

  return {
    hidden: Array.from({ length: hidden }, () => row(shape.inputs, 1, () => small(0.5))),
    output: Array.from({ length: outputCount(shape.classes) }, () =>
      row(hidden === 0 ? shape.inputs : hidden, 0.5, () => 0),
    ),
  };
}

// A neuron's weighted sum of what it reads, its bias added last.
function sumThenBias(row: readonly number[], values: readonly number[]): number {
  const count = row.length - 1;
  let sum = 0;
  for (let i = 0; i < count; i++) sum += (row[i] ?? 0) * (values[i] ?? 0);

  return sum + (row[count] ?? 0);
}

// The same, its bias taken first: the order Neuro-Pet's output neuron added its hidden layer in.
function biasThenSum(row: readonly number[], values: readonly number[]): number {
  const count = row.length - 1;
  let sum = row[count] ?? 0;
  for (let i = 0; i < count; i++) sum += (row[i] ?? 0) * (values[i] ?? 0);

  return sum;
}

function softmax(sums: readonly number[]): number[] {
  const top = Math.max(...sums);
  const powers = sums.map((sum) => Math.exp(sum - top));
  const total = powers.reduce((a, b) => a + b, 0);

  return powers.map((power) => power / total);
}

// One pass forward: the hidden layer's activations, and each output neuron's answer (the sigmoid's
// one number for two classes, the softmax's one per class otherwise).
function forward(
  weights: Weights,
  input: readonly number[],
): { activations: number[]; answers: number[] } {
  const activations = weights.hidden.map((row) => Math.tanh(sumThenBias(row, input)));
  const sums =
    weights.hidden.length === 0
      ? weights.output.map((row) => sumThenBias(row, input))
      : weights.output.map((row) => biasThenSum(row, activations));
  const answers = sums.length === 1 ? [sigmoid(sums[0] ?? 0)] : softmax(sums);

  return { activations, answers };
}

// How sure the creature is of each class, from 0 to 1; they add up to 1.
export function probabilities(weights: Weights, input: readonly number[]): number[] {
  const { answers } = forward(weights, input);
  if (answers.length === 1) {
    const p = answers[0] ?? 0;

    return [1 - p, p];
  }

  return answers;
}

// The class the creature picks: with two classes, 1 when it is more than half sure; otherwise the
// class it is surest of (the first, on a tie).
export function classify(weights: Weights, input: readonly number[]): number {
  const { answers } = forward(weights, input);
  if (answers.length === 1) return (answers[0] ?? 0) > 0.5 ? 1 : 0;
  let best = 0;
  answers.forEach((p, k) => {
    if (p > (answers[best] ?? 0)) best = k;
  });

  return best;
}

const EPSILON = 1e-7;
const clamp = (p: number) => Math.min(1 - EPSILON, Math.max(EPSILON, p));

// The average cross-entropy: how wrong the creature is, 0 when it is sure and right.
export function loss(weights: Weights, examples: readonly Example[]): number {
  if (examples.length === 0) return 0;
  let total = 0;
  for (const { input, label } of examples) {
    const { answers } = forward(weights, input);
    if (answers.length === 1) {
      const p = clamp(answers[0] ?? 0);
      total -= label === 1 ? Math.log(p) : Math.log(1 - p);
    } else {
      total -= Math.log(clamp(answers[label] ?? 0));
    }
  }

  return total / examples.length;
}

// How many examples the creature judges right.
export function correctCount(weights: Weights, examples: readonly Example[]): number {
  return examples.filter(({ input, label }) => classify(weights, input) === label).length;
}

// One step of gradient descent over every example (back-propagation by hand). For a sigmoid or a
// softmax under cross-entropy, an output neuron's error is its answer less its target.
function step(weights: Weights, examples: readonly Example[], rate: number): Weights {
  const n = examples.length;
  const direct = weights.hidden.length === 0;
  const gradHidden = weights.hidden.map((row) => row.map(() => 0));
  const gradOutput = weights.output.map((row) => row.map(() => 0));

  for (const { input, label } of examples) {
    const { activations, answers } = forward(weights, input);
    const deltas = answers.map(
      (answer, k) => answer - (answers.length === 1 ? label : k === label ? 1 : 0),
    );
    const read = direct ? input : activations;
    deltas.forEach((delta, k) => {
      const grad = gradOutput[k] ?? [];
      const last = grad.length - 1;
      for (let i = 0; i < last; i++) grad[i] = (grad[i] ?? 0) + delta * (read[i] ?? 0);
      grad[last] = (grad[last] ?? 0) + delta;
    });
    if (direct) continue;
    activations.forEach((a, j) => {
      let back = 0;
      deltas.forEach((delta, k) => {
        back += delta * (weights.output[k]?.[j] ?? 0);
      });
      back *= 1 - a * a;
      const grad = gradHidden[j] ?? [];
      const last = grad.length - 1;
      for (let i = 0; i < last; i++) grad[i] = (grad[i] ?? 0) + back * (input[i] ?? 0);
      grad[last] = (grad[last] ?? 0) + back;
    });
  }

  const move = (rows: readonly (readonly number[])[], grads: readonly (readonly number[])[]) =>
    rows.map((row, j) => row.map((w, i) => w - (rate * (grads[j]?.[i] ?? 0)) / n));

  return { hidden: move(weights.hidden, gradHidden), output: move(weights.output, gradOutput) };
}

// What a training run leaves: the trained weights, a few of the weights on the way (for the
// animation), and the loss on the examples and on the examples it never trained on, along the way.
export type Training = {
  weights: Weights;
  frames: readonly Weights[];
  trainLoss: readonly number[];
  checkLoss: readonly number[];
};

const FRAMES = 24;
const CURVE_POINTS = 60;

type TrainOptions = {
  // Examples the creatures never train on, to see how they judge new ones.
  check?: readonly Example[];
  // 2 unless the examples have more.
  classes?: number;
};

export function train(
  settings: Settings,
  examples: readonly Example[],
  { check = [], classes = 2 }: TrainOptions = {},
): Training {
  const hidden = Math.max(0, Math.min(MAX_HIDDEN, Math.round(settings.hidden)));
  const epochs = Math.max(1, Math.min(MAX_EPOCHS, Math.round(settings.epochs)));
  const inputs = examples.at(0)?.input.length ?? check.at(0)?.input.length ?? 0;
  let weights = initialWeights({ inputs, classes }, hidden);
  const frames: Weights[] = [weights];
  const trainLoss: number[] = [loss(weights, examples)];
  const checkLoss: number[] = check.length > 0 ? [loss(weights, check)] : [];
  const frameEvery = Math.max(1, Math.round(epochs / FRAMES));
  const curveEvery = Math.max(1, Math.round(epochs / CURVE_POINTS));

  for (let epoch = 1; epoch <= epochs; epoch++) {
    if (examples.length > 0) weights = step(weights, examples, settings.rate);
    if (epoch % frameEvery === 0 || epoch === epochs) frames.push(weights);
    if (epoch % curveEvery === 0 || epoch === epochs) {
      trainLoss.push(loss(weights, examples));
      if (check.length > 0) checkLoss.push(loss(weights, check));
    }
  }

  return { weights, frames, trainLoss, checkLoss };
}

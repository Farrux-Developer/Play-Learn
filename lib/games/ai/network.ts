// The pet's brain: a real, small neural network, and the gradient descent that trains it. Two
// inputs (a fruit's colour and softness, each from -1 to 1), an optional hidden layer of tanh
// neurons, and one sigmoid neuron that says how sure the pet is that the fruit is ripe. Pure and
// deterministic, with no imports: Node tests it, and the training worker runs it as it is.

// One example: where the fruit sits on the plot, and whether it is ripe (1) or not (0).
export type Fruit = { x: number; y: number; ripe: 0 | 1 };

// The weights of the network. Without a hidden layer `hidden` is empty and `output` holds the
// two input weights; with one, `hidden[j]` holds neuron j's two input weights and its bias, and
// `output` holds one weight per hidden neuron.
export type Weights = {
  hidden: readonly (readonly [number, number, number])[];
  output: readonly number[];
  bias: number;
};

export type Settings = {
  // Neurons in the hidden layer, 0 for none.
  hidden: number;
  // How far each step of gradient descent moves the weights.
  rate: number;
  // How many steps, each over every training example.
  epochs: number;
};

export const MAX_HIDDEN = 16;
export const MAX_EPOCHS = 5000;

// A seeded random number generator (mulberry32): the same settings always train the same pet.
function random(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

// The starting weights: small, and the same for the same number of hidden neurons.
export function initialWeights(hidden: number, seed = 7): Weights {
  const next = random(seed + hidden * 101);
  const small = (scale: number) => (next() * 2 - 1) * scale;

  return {
    hidden: Array.from({ length: hidden }, () => [small(1), small(1), small(0.5)] as const),
    output: Array.from({ length: hidden === 0 ? 2 : hidden }, () => small(0.5)),
    bias: 0,
  };
}

// How sure the pet is, from 0 to 1, that a fruit at (x, y) is ripe.
export function predict(weights: Weights, x: number, y: number): number {
  if (weights.hidden.length === 0) {
    const [wx = 0, wy = 0] = weights.output;

    return sigmoid(wx * x + wy * y + weights.bias);
  }
  let sum = weights.bias;
  weights.hidden.forEach(([wx, wy, b], index) => {
    sum += (weights.output[index] ?? 0) * Math.tanh(wx * x + wy * y + b);
  });

  return sigmoid(sum);
}

const EPSILON = 1e-7;

// The average cross-entropy: how wrong the pet is, 0 when it is sure and right.
export function loss(weights: Weights, fruit: readonly Fruit[]): number {
  if (fruit.length === 0) return 0;
  let total = 0;
  for (const { x, y, ripe } of fruit) {
    const p = Math.min(1 - EPSILON, Math.max(EPSILON, predict(weights, x, y)));
    total -= ripe === 1 ? Math.log(p) : Math.log(1 - p);
  }

  return total / fruit.length;
}

// How many fruit the pet judges right: ripe when it is more than half sure.
export function correctCount(weights: Weights, fruit: readonly Fruit[]): number {
  return fruit.filter(({ x, y, ripe }) => (predict(weights, x, y) > 0.5 ? 1 : 0) === ripe).length;
}

// One step of gradient descent over every example (back-propagation by hand).
function step(weights: Weights, fruit: readonly Fruit[], rate: number): Weights {
  const n = fruit.length;
  const hiddenCount = weights.hidden.length;
  const gradHidden = weights.hidden.map(() => [0, 0, 0]);
  const gradOutput = weights.output.map(() => 0);
  let gradBias = 0;

  for (const { x, y, ripe } of fruit) {
    if (hiddenCount === 0) {
      const delta = predict(weights, x, y) - ripe;
      gradOutput[0] = (gradOutput[0] ?? 0) + delta * x;
      gradOutput[1] = (gradOutput[1] ?? 0) + delta * y;
      gradBias += delta;
      continue;
    }
    const activations = weights.hidden.map(([wx, wy, b]) => Math.tanh(wx * x + wy * y + b));
    let sum = weights.bias;
    activations.forEach((a, j) => {
      sum += (weights.output[j] ?? 0) * a;
    });
    const delta = sigmoid(sum) - ripe;
    gradBias += delta;
    activations.forEach((a, j) => {
      gradOutput[j] = (gradOutput[j] ?? 0) + delta * a;
      const back = delta * (weights.output[j] ?? 0) * (1 - a * a);
      const grad = gradHidden[j];
      grad[0] = (grad[0] ?? 0) + back * x;
      grad[1] = (grad[1] ?? 0) + back * y;
      grad[2] = (grad[2] ?? 0) + back;
    });
  }

  return {
    hidden: weights.hidden.map(([wx, wy, b], j) => {
      const [gx = 0, gy = 0, gb = 0] = gradHidden[j] ?? [];

      return [wx - (rate * gx) / n, wy - (rate * gy) / n, b - (rate * gb) / n] as const;
    }),
    output: weights.output.map((w, j) => w - (rate * (gradOutput[j] ?? 0)) / n),
    bias: weights.bias - (rate * gradBias) / n,
  };
}

// What a training run leaves: the trained weights, a few of the weights on the way (for the
// animation), and the loss on the examples and on the fruit the pet never saw, along the way.
export type Training = {
  weights: Weights;
  frames: readonly Weights[];
  trainLoss: readonly number[];
  checkLoss: readonly number[];
};

const FRAMES = 24;
const CURVE_POINTS = 60;

export function train(
  settings: Settings,
  fruit: readonly Fruit[],
  check: readonly Fruit[] = [],
): Training {
  const hidden = Math.max(0, Math.min(MAX_HIDDEN, Math.round(settings.hidden)));
  const epochs = Math.max(1, Math.min(MAX_EPOCHS, Math.round(settings.epochs)));
  let weights = initialWeights(hidden);
  const frames: Weights[] = [weights];
  const trainLoss: number[] = [loss(weights, fruit)];
  const checkLoss: number[] = check.length > 0 ? [loss(weights, check)] : [];
  const frameEvery = Math.max(1, Math.round(epochs / FRAMES));
  const curveEvery = Math.max(1, Math.round(epochs / CURVE_POINTS));

  for (let epoch = 1; epoch <= epochs; epoch++) {
    weights = step(weights, fruit, settings.rate);
    if (epoch % frameEvery === 0 || epoch === epochs) frames.push(weights);
    if (epoch % curveEvery === 0 || epoch === epochs) {
      trainLoss.push(loss(weights, fruit));
      if (check.length > 0) checkLoss.push(loss(weights, check));
    }
  }

  return { weights, frames, trainLoss, checkLoss };
}

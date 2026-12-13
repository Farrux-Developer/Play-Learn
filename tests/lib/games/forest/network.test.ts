// The creatures' network: Neuro-Pet's tests carried over to any number of inputs and classes, the
// gradients checked against finite differences for the sigmoid and the softmax, and the numbers of
// Neuro-Pet's stages, which the forest's missions 8 to 12 reuse, kept exactly.

import { describe, expect, it } from "vitest";
import { clearing, examplesOf, meadow, ringBerries } from "@/lib/games/forest/berries";
import {
  type Example,
  MAX_HIDDEN,
  type Shape,
  type Weights,
  classify,
  correctCount,
  initialWeights,
  loss,
  probabilities,
  train,
} from "@/lib/games/forest/network";

const orchard = examplesOf(clearing);

// Four clouds on a plane, one per class: what a softmax output has to tell apart.
const corners: Example[] = [
  [0.7, 0.6, 0],
  [0.8, 0.9, 0],
  [0.5, 0.8, 0],
  [-0.7, 0.6, 1],
  [-0.9, 0.8, 1],
  [-0.6, 0.9, 1],
  [-0.7, -0.6, 2],
  [-0.8, -0.9, 2],
  [-0.5, -0.7, 2],
  [0.7, -0.6, 3],
  [0.9, -0.8, 3],
  [0.6, -0.9, 3],
].map(([x = 0, y = 0, label = 0]) => ({ input: [x, y], label }));

const sigmoid = (value: number) => 1 / (1 + Math.exp(-value));

describe("the answers", () => {
  it("are probabilities between 0 and 1 that add up to 1, for two classes and for more", () => {
    const binary: Weights = { hidden: [[3, -2, 1]], output: [[5, -1]] };
    const four = initialWeights({ inputs: 2, classes: 4 }, 3);
    for (const input of [
      [-1, -1],
      [0, 0],
      [1, 1],
    ]) {
      for (const weights of [binary, four]) {
        const answer = probabilities(weights, input);
        for (const p of answer) {
          expect(p).toBeGreaterThan(0);
          expect(p).toBeLessThan(1);
        }
        expect(answer.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
      }
    }
    expect(probabilities(four, [0, 0])).toHaveLength(4);
  });

  it("without hidden neurons is one neuron: the sigmoid of a weighted sum", () => {
    const weights: Weights = { hidden: [], output: [[2, -1, 0.5]] };
    const sum = 2 * 0.5 - 1 * 0.25 + 0.5;
    expect(probabilities(weights, [0.5, 0.25])[1]).toBeCloseTo(sigmoid(sum), 12);
  });

  it("with more than two classes is a softmax over one weighted sum per class", () => {
    const weights: Weights = {
      hidden: [],
      output: [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    };
    const sums = [0.4, -0.2, 1];
    const total = sums.reduce((a, s) => a + Math.exp(s), 0);
    const answer = probabilities(weights, [0.4, -0.2]);
    sums.forEach((s, k) => {
      expect(answer[k]).toBeCloseTo(Math.exp(s) / total, 12);
    });
    expect(classify(weights, [0.4, -0.2])).toBe(2);
    // A huge sum does not overflow: the softmax subtracts the largest first.
    expect(probabilities({ hidden: [], output: [[1000], [0]] }, [1])).toEqual([1, 0]);
  });

  it("counts an example as right on the right side of one half, or by the surest class", () => {
    const sure: Weights = { hidden: [], output: [[10, 0, 0]] };
    expect(
      correctCount(sure, [
        { input: [0.5, 0], label: 1 },
        { input: [-0.5, 0], label: 1 },
      ]),
    ).toBe(1);
    expect(classify(sure, [0, 0])).toBe(0);
  });
});

describe("the starting weights", () => {
  it("are the same every time, so a training is the same on every device", () => {
    const shape: Shape = { inputs: 5, classes: 4 };
    expect(initialWeights(shape, 4)).toEqual(initialWeights(shape, 4));
    expect(train({ hidden: 3, rate: 1, epochs: 100 }, orchard)).toEqual(
      train({ hidden: 3, rate: 1, epochs: 100 }, orchard),
    );
    expect(train({ hidden: 2, rate: 1, epochs: 50 }, corners, { classes: 4 })).toEqual(
      train({ hidden: 2, rate: 1, epochs: 50 }, corners, { classes: 4 }),
    );
  });

  it("have one row per neuron, its input weights and then its bias", () => {
    const direct = initialWeights({ inputs: 3, classes: 2 }, 0);
    expect(direct.hidden).toHaveLength(0);
    expect(direct.output).toHaveLength(1);
    expect(direct.output[0]).toHaveLength(4);
    const deep = initialWeights({ inputs: 3, classes: 4 }, 5);
    expect(deep.hidden).toHaveLength(5);
    for (const row of deep.hidden) expect(row).toHaveLength(4);
    expect(deep.output).toHaveLength(4);
    for (const row of deep.output) {
      expect(row).toHaveLength(6);
      expect(row.at(-1)).toBe(0);
    }
  });
});

describe("training", () => {
  it("lowers the loss with a small enough step, with and without a hidden layer", () => {
    for (const [examples, classes] of [
      [orchard, 2],
      [corners, 4],
    ] as const) {
      for (const hidden of [0, 1, 4]) {
        const shape = { inputs: 2, classes };
        const before = loss(initialWeights(shape, hidden), examples);
        const after = loss(
          train({ hidden, rate: 0.5, epochs: 1 }, examples, { classes }).weights,
          examples,
        );
        expect(after, `${String(classes)} classes, hidden ${String(hidden)}`).toBeLessThan(before);
      }
    }
  });

  it("tells four classes apart", () => {
    const { weights } = train({ hidden: 0, rate: 1, epochs: 300 }, corners, { classes: 4 });
    expect(correctCount(weights, corners)).toBe(corners.length);
  });

  it("keeps frames for the animation and the loss along the way", () => {
    const training = train({ hidden: 2, rate: 1, epochs: 500 }, orchard, {
      check: orchard.slice(0, 4),
    });
    expect(training.frames.length).toBeGreaterThan(10);
    expect(training.frames.length).toBeLessThanOrEqual(30);
    expect(training.frames.at(-1)).toEqual(training.weights);
    expect(training.trainLoss.at(-1)).toBeCloseTo(loss(training.weights, orchard), 12);
    expect(training.checkLoss).toHaveLength(training.trainLoss.length);
    expect(train({ hidden: 0, rate: 1, epochs: 50 }, orchard).checkLoss).toEqual([]);
  });

  it("keeps the hidden layer and the steps within their limits", () => {
    expect(train({ hidden: 99, rate: 1, epochs: 1 }, orchard).weights.hidden).toHaveLength(
      MAX_HIDDEN,
    );
    expect(train({ hidden: -3, rate: 1, epochs: 1 }, orchard).weights.hidden).toHaveLength(0);
    expect(train({ hidden: 2, rate: 1, epochs: 0 }, orchard).frames).toHaveLength(2);
  });
});

// One step with a tiny rate moves each weight by -rate times its derivative; the derivative is
// measured by nudging that weight and watching the loss.
function checkGradients(examples: readonly Example[], shape: Shape, hidden: number) {
  const rate = 1e-4;
  const h = 1e-6;
  const start = initialWeights(shape, hidden);
  const stepped = train({ hidden, rate, epochs: 1 }, examples, { classes: shape.classes }).weights;
  const base = loss(start, examples);
  const nudge = (layer: "hidden" | "output", row: number, column: number) => {
    const rows = start[layer].map((r, j) =>
      j === row ? r.map((w, i) => (i === column ? w + h : w)) : r,
    );

    return (loss({ ...start, [layer]: rows }, examples) - base) / h;
  };
  const moved = (layer: "hidden" | "output", row: number, column: number) =>
    ((start[layer][row]?.[column] ?? 0) - (stepped[layer][row]?.[column] ?? 0)) / rate;

  const places: [layer: "hidden" | "output", row: number, column: number][] = [];
  start.output.forEach((r, j) => {
    places.push(["output", j, 0], ["output", j, r.length - 1]);
  });
  start.hidden.forEach((r, j) => {
    places.push(["hidden", j, 1], ["hidden", j, r.length - 1]);
  });
  for (const [layer, row, column] of places) {
    expect(moved(layer, row, column), `${layer}[${String(row)}][${String(column)}]`).toBeCloseTo(
      nudge(layer, row, column),
      4,
    );
  }
}

describe("the gradient", () => {
  it("of the sigmoid neuron matches a numerical derivative", () => {
    checkGradients(orchard, { inputs: 2, classes: 2 }, 0);
    checkGradients(orchard, { inputs: 2, classes: 2 }, 2);
  });

  it("of the softmax matches a numerical derivative", () => {
    checkGradients(corners, { inputs: 2, classes: 4 }, 0);
    checkGradients(corners, { inputs: 2, classes: 4 }, 3);
  });

  it("of many inputs matches a numerical derivative", () => {
    const wide = corners.map(({ input, label }) => ({
      input: [...input, input[0] ?? 0, 1, 0, -(input[1] ?? 0)],
      label,
    }));
    checkGradients(wide, { inputs: 6, classes: 4 }, 2);
  });
});

// Measured with Neuro-Pet's network on its stages; the forest's network gives them bit for bit,
// so the measured numbers in content/games/ai.ts and its design document still hold.
describe("Neuro-Pet's stages", () => {
  const ring = examplesOf(ringBerries(24, 3));
  const fog = examplesOf(ringBerries(40, 31, 4));
  const newForest = examplesOf(ringBerries(100, 32));

  it("the learning rate: too slow at 0.03, the goal at 10", () => {
    const meadowExamples = examplesOf(meadow);
    const slow = train({ hidden: 0, rate: 0.03, epochs: 50 }, meadowExamples);
    expect(slow.trainLoss.at(-1)).toBeCloseTo(0.752896279097717, 10);
    const fast = train({ hidden: 0, rate: 10, epochs: 50 }, meadowExamples);
    expect(fast.trainLoss.at(-1)).toBeCloseTo(0.1673853031457049, 10);
  });

  it("the ring: one line falls short, four hidden neurons judge every berry", () => {
    expect(correctCount(train({ hidden: 0, rate: 3, epochs: 500 }, ring).weights, ring)).toBe(14);
    expect(correctCount(train({ hidden: 4, rate: 3, epochs: 500 }, ring).weights, ring)).toBe(24);
  });

  it("overfitting: 5000 steps learn the examples by heart, 300 judge the new forest", () => {
    const long = train({ hidden: 16, rate: 3, epochs: 5000 }, fog).weights;
    expect(correctCount(long, fog)).toBe(39);
    expect(correctCount(long, newForest)).toBe(71);
    const short = train({ hidden: 16, rate: 3, epochs: 300 }, fog).weights;
    expect(correctCount(short, newForest)).toBe(92);
  }, 60_000);
});

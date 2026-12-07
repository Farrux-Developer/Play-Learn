import { describe, expect, it } from "vitest";
import { orchard } from "@/lib/games/ai/fruit";
import {
  type Weights,
  correctCount,
  initialWeights,
  loss,
  predict,
  train,
} from "@/lib/games/ai/network";

describe("the pet's network", () => {
  it("answers a probability between 0 and 1", () => {
    const weights: Weights = { hidden: [[3, -2, 1]], output: [5], bias: -1 };
    for (const [x, y] of [
      [-1, -1],
      [0, 0],
      [1, 1],
    ] as const) {
      const p = predict(weights, x, y);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThan(1);
    }
  });

  it("without hidden neurons is one neuron: the sigmoid of a weighted sum", () => {
    const weights: Weights = { hidden: [], output: [2, -1], bias: 0.5 };
    const sum = 2 * 0.5 - 1 * 0.25 + 0.5;
    expect(predict(weights, 0.5, 0.25)).toBeCloseTo(1 / (1 + Math.exp(-sum)), 12);
  });

  it("starts from the same weights every time, so a training is the same on every device", () => {
    expect(initialWeights(4)).toEqual(initialWeights(4));
    expect(train({ hidden: 3, rate: 1, epochs: 100 }, orchard)).toEqual(
      train({ hidden: 3, rate: 1, epochs: 100 }, orchard),
    );
    expect(initialWeights(0).hidden).toHaveLength(0);
    expect(initialWeights(5).hidden).toHaveLength(5);
  });

  it("lowers its loss with a small enough step, with and without a hidden layer", () => {
    for (const hidden of [0, 1, 4]) {
      const before = loss(initialWeights(hidden), orchard);
      const after = loss(train({ hidden, rate: 0.5, epochs: 1 }, orchard).weights, orchard);
      expect(after, `hidden ${String(hidden)}`).toBeLessThan(before);
    }
  });

  it("follows the gradient of the loss: one step matches a numerical derivative", () => {
    // With a tiny rate, one step moves each weight by -rate times its derivative.
    const rate = 1e-4;
    const start = initialWeights(2);
    const stepped = train({ hidden: 2, rate, epochs: 1 }, orchard).weights;
    const h = 1e-6;
    const shifted = (change: (w: Weights) => Weights) =>
      (loss(change(start), orchard) - loss(start, orchard)) / h;
    const bias = shifted((w) => ({ ...w, bias: w.bias + h }));
    expect((start.bias - stepped.bias) / rate).toBeCloseTo(bias, 4);
    const output = shifted((w) => ({
      ...w,
      output: w.output.map((v, i) => (i === 1 ? v + h : v)),
    }));
    expect(((start.output[1] ?? 0) - (stepped.output[1] ?? 0)) / rate).toBeCloseTo(output, 4);
    const hidden = shifted((w) => ({
      ...w,
      hidden: w.hidden.map(([a, b, c], i) => [i === 0 ? a + h : a, b, c] as const),
    }));
    expect(((start.hidden[0]?.[0] ?? 0) - (stepped.hidden[0]?.[0] ?? 0)) / rate).toBeCloseTo(
      hidden,
      4,
    );
  });

  it("keeps frames for the animation and the loss along the way", () => {
    const training = train({ hidden: 2, rate: 1, epochs: 500 }, orchard, orchard.slice(0, 4));
    expect(training.frames.length).toBeGreaterThan(10);
    expect(training.frames.length).toBeLessThanOrEqual(30);
    expect(training.frames.at(-1)).toEqual(training.weights);
    expect(training.trainLoss.at(-1)).toBeCloseTo(loss(training.weights, orchard), 12);
    expect(training.checkLoss).toHaveLength(training.trainLoss.length);
    expect(train({ hidden: 0, rate: 1, epochs: 50 }, orchard).checkLoss).toEqual([]);
  });

  it("keeps the hidden layer and the steps within their limits", () => {
    expect(train({ hidden: 99, rate: 1, epochs: 1 }, orchard).weights.hidden).toHaveLength(16);
    expect(train({ hidden: -3, rate: 1, epochs: 1 }, orchard).weights.hidden).toHaveLength(0);
  });

  it("counts a fruit as judged right when its answer is on the right side of one half", () => {
    const sure: Weights = { hidden: [], output: [10, 0], bias: 0 };
    expect(
      correctCount(sure, [
        { x: 0.5, y: 0, ripe: 1 },
        { x: -0.5, y: 0, ripe: 1 },
      ]),
    ).toBe(1);
  });
});

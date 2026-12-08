import { describe, expect, it } from "vitest";
import { aiStages } from "@/content/games/ai";
import { parseNeuron, parseSettings, snapWeight, trendOf } from "@/lib/games/ai/source";

const [neuron, rate, hidden, boss] = aiStages;

describe("what a stage makes of the learner's draft", () => {
  it("snaps a weight to the slider's grid and limits", () => {
    expect(snapWeight(1.234)).toBe(1.2);
    expect(snapWeight(-0.06)).toBe(-0.1);
    expect(snapWeight(9)).toBe(4);
    expect(snapWeight(-9)).toBe(-4);
  });

  it("starts the neuron from the starter, and keeps what the learner set", () => {
    expect(parseNeuron(undefined, neuron)).toEqual(neuron.starter);
    expect(parseNeuron("not json", neuron)).toEqual(neuron.starter);
    expect(parseNeuron('{"colour":2.04,"bias":"x"}', neuron)).toEqual({
      ...neuron.starter,
      colour: 2,
    });
  });

  it("reads only the controls of the stage, and only values the controls offer", () => {
    expect(parseSettings(undefined, rate)).toEqual(rate.starter);
    expect(parseSettings('{"rate":10,"hidden":5,"epochs":5000}', rate)).toEqual({
      ...rate.starter,
      rate: 10,
    });
    expect(parseSettings('{"rate":7}', rate)).toEqual(rate.starter);
    expect(parseSettings('{"hidden":4,"rate":100}', hidden)).toEqual({
      ...hidden.starter,
      hidden: 4,
    });
    expect(parseSettings('{"hidden":9}', hidden)).toEqual(hidden.starter);
    expect(parseSettings('{"hidden":2.5}', hidden)).toEqual(hidden.starter);
    expect(parseSettings('{"hidden":0,"epochs":300}', boss)).toEqual({
      ...boss.starter,
      epochs: 300,
    });
  });
});

describe("how a loss curve ended", () => {
  it("is falling when it still drops at the end", () => {
    expect(trendOf([0.7, 0.6, 0.5, 0.4, 0.3, 0.2])).toBe("falling");
  });

  it("is bouncing when it rises more than once", () => {
    expect(trendOf([0.7, 0.3, 0.6, 0.2, 0.5, 0.3])).toBe("bouncing");
  });

  it("is settled when it has flattened out", () => {
    expect(trendOf([0.7, 0.3, 0.2, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19, 0.19])).toBe("settled");
  });
});

import { describe, expect, it } from "vitest";
import {
  isAcceptedText,
  isRightChoice,
  isRightNumber,
  isRightOrder,
  scoreQuiz,
  shuffledIndexes,
} from "@/lib/checks/answers";

describe("isRightChoice", () => {
  it("needs exactly the correct options, in any order", () => {
    expect(isRightChoice([0, 2], [2, 0])).toBe(true);
    expect(isRightChoice([0, 2], [0])).toBe(false);
    expect(isRightChoice([0, 2], [0, 1, 2])).toBe(false);
    expect(isRightChoice([1], [])).toBe(false);
  });
});

describe("isAcceptedText", () => {
  it("ignores case, extra spaces and the difference between ё and е", () => {
    expect(isAcceptedText(["Ёлка в лесу"], "  елка   В ЛЕСУ ")).toBe(true);
  });

  it("accepts any listed spelling, and nothing else", () => {
    expect(isAcceptedText(["id", "идентификатор"], "ID")).toBe(true);
    expect(isAcceptedText(["id"], "idx")).toBe(false);
    expect(isAcceptedText(["id"], "")).toBe(false);
  });
});

describe("isRightNumber", () => {
  it("reads numbers typed the Russian way", () => {
    expect(isRightNumber(0.5, 0, "0,5")).toBe(true);
    expect(isRightNumber(-2, 0, "−2")).toBe(true);
    expect(isRightNumber(1000, 0, "1 000")).toBe(true);
  });

  it("allows only the given distance from the answer", () => {
    expect(isRightNumber(3.14, 0.01, "3.15")).toBe(true);
    expect(isRightNumber(3.14, 0.01, "3.16")).toBe(false);
    expect(isRightNumber(0.3, 0, "0.30000000000000004")).toBe(true);
  });

  it("refuses text that is not a number", () => {
    for (const text of ["", "  ", "два", "2a", "1,2,3", "Infinity"]) {
      expect(isRightNumber(2, 0, text), text).toBe(false);
    }
  });
});

describe("isRightOrder", () => {
  it("expects the original positions in order", () => {
    expect(isRightOrder([0, 1, 2])).toBe(true);
    expect(isRightOrder([0, 2, 1])).toBe(false);
  });
});

describe("shuffledIndexes", () => {
  it("is a permutation that stays the same for the same seed", () => {
    const order = shuffledIndexes(6, "task-1");

    expect([...order].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(shuffledIndexes(6, "task-1")).toEqual(order);
  });

  it("never leaves two or more items in their original order", () => {
    for (let seed = 0; seed < 200; seed += 1) {
      expect(isRightOrder(shuffledIndexes(3, `seed-${seed}`))).toBe(false);
    }
  });

  it("spreads the first item over all positions", () => {
    const positions = new Set(
      Array.from({ length: 100 }, (_, seed) => shuffledIndexes(4, `q${seed}`).indexOf(0)),
    );

    expect(positions.size).toBe(4);
  });

  it("copes with one item or none", () => {
    expect(shuffledIndexes(1, "a")).toEqual([0]);
    expect(shuffledIndexes(0, "a")).toEqual([]);
  });
});

describe("scoreQuiz", () => {
  const quiz = [0, 1, 2].map((correct) => ({
    prompt: "p",
    options: ["a", "b", "c"],
    correct,
    explanation: "e",
  }));

  it("marks each answer", () => {
    expect(scoreQuiz(quiz, [0, 2, undefined])).toEqual({
      correct: 1,
      total: 3,
      marks: [true, false, false],
    });
  });
});

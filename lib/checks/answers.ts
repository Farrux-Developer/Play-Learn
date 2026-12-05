// Auto-checking of answers that are compared on the page: choices, text, numbers, orderings and
// quizzes.

import type { QuizQuestion } from "@/content/schema";

export function isRightChoice(correct: readonly number[], selected: readonly number[]): boolean {
  const chosen = new Set(selected);

  return chosen.size === correct.length && correct.every((index) => chosen.has(index));
}

export function normalizeText(text: string): string {
  return text.trim().toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ");
}

export function isAcceptedText(accept: readonly string[], value: string): boolean {
  const typed = normalizeText(value);

  return typed !== "" && accept.some((answer) => normalizeText(answer) === typed);
}

// Reads "1 000", "0,5" and "−2" too.
export function parseNumber(text: string): number | undefined {
  const cleaned = text.replace(/\s/g, "").replace("−", "-").replace(",", ".");

  return /^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned) ? Number(cleaned) : undefined;
}

export function isRightNumber(answer: number, tolerance: number, value: string): boolean {
  const typed = parseNumber(value);

  // The tiny extra covers the rounding of binary fractions.
  return typed !== undefined && Math.abs(typed - answer) <= tolerance + 1e-9;
}

// `order` lists original positions in the order the learner arranged them.
export function isRightOrder(order: readonly number[]): boolean {
  return order.every((original, position) => original === position);
}

function hash(text: string): number {
  let value = 2_166_136_261;
  for (const character of text) {
    value = Math.imul(value ^ (character.codePointAt(0) ?? 0), 16_777_619);
  }

  return value >>> 0;
}

// A small seeded random generator (mulberry32), so server and browser shuffle alike.
function randomFrom(seed: number): () => number {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

// The positions 0…length-1 in a mixed order that depends only on `seed`, and that is never the
// original one when there is anything to mix.
export function shuffledIndexes(length: number, seed: string): number[] {
  const random = randomFrom(hash(seed));
  const pool = Array.from({ length }, (_, index) => index);
  const order: number[] = [];
  while (pool.length > 0) {
    order.push(...pool.splice(Math.floor(random() * pool.length), 1));
  }
  if (length > 1 && isRightOrder(order)) order.push(...order.splice(0, 1));

  return order;
}

export type QuizResult = {
  correct: number;
  total: number;
  // Whether each question was answered correctly.
  marks: boolean[];
};

// `answers` holds the chosen option of each question, by position.
export function scoreQuiz(
  quiz: readonly QuizQuestion[],
  answers: readonly (number | undefined)[],
): QuizResult {
  const marks = quiz.map((question, index) => answers[index] === question.correct);

  return { correct: marks.filter(Boolean).length, total: quiz.length, marks };
}

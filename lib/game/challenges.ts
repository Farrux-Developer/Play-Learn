// The checks of the three kinds of challenge, and the order they start in. Pure, so tests run them
// and every attempt is judged the same way.

import type { DebugChallenge, OrderChallenge, SchemeChallenge } from "@/content/island-schema";
import { shuffledIndexes } from "@/lib/checks/answers";

// The lines of an order challenge as it starts: shuffled the same way on every visit, and never
// already in order (two equal lines count as one in their place).
export function orderStart(challenge: OrderChallenge): number[] {
  const order = shuffledIndexes(challenge.lines.length, challenge.id);
  if (!isOrderRight(order, challenge)) return order;

  // Equal lines can make a shuffle read as solved: move the first line to the end.
  return [...order.slice(1), order[0]];
}

// `order` holds the index of the line in each place.
export function isOrderRight(order: readonly number[], challenge: OrderChallenge): boolean {
  return linesInPlace(order, challenge) === challenge.lines.length;
}

export function linesInPlace(order: readonly number[], challenge: OrderChallenge): number {
  return order.filter((line, place) => challenge.lines[line] === challenge.lines[place]).length;
}

// Moves the line at `from` to the place `to`, clamped to the list.
export function moveLine(order: readonly number[], from: number, to: number): number[] {
  const next = [...order];
  if (from < 0 || from >= next.length) return next;
  next.splice(Math.max(0, Math.min(to, next.length - 1)), 0, ...next.splice(from, 1));

  return next;
}

// Every part of a scheme, slots' and extras', in a fixed shuffled order.
export function schemeParts(challenge: SchemeChallenge): string[] {
  const parts = [...challenge.slots.map((slot) => slot.part), ...challenge.extras];

  return shuffledIndexes(parts.length, challenge.id).map((index) => parts[index]);
}

// `filled` holds the part placed in each slot, or null.
export function isSchemeRight(
  filled: readonly (string | null)[],
  challenge: SchemeChallenge,
): boolean {
  return (
    filled.length === challenge.slots.length &&
    filled.every((part, index) => part === challenge.slots[index].part)
  );
}

export function slotsRight(filled: readonly (string | null)[], challenge: SchemeChallenge): number {
  return filled.filter((part, index) => part === challenge.slots.at(index)?.part).length;
}

export function isDebugRight(
  line: number | null,
  fix: number | null,
  challenge: DebugChallenge,
): boolean {
  return line === challenge.bug && fix === challenge.fix;
}

// The blocks challenge: HTML blocks put in order and nested. Pure, so it runs in Node.

import type { BlocksChallenge, Placement } from "@/content/world-schema";

function same(first: readonly Placement[], second: readonly Placement[]): boolean {
  return (
    first.length === second.length &&
    first.every(
      (placement, index) =>
        placement.block === second[index].block && placement.depth === second[index].depth,
    )
  );
}

export function isArrangementAccepted(
  arrangement: readonly Placement[],
  challenge: BlocksChallenge,
): boolean {
  return challenge.accepted.some((accepted) => same(arrangement, accepted));
}

// Moves the block at `from` to the place `to`, clamped to the list.
export function moveBlock(
  arrangement: readonly Placement[],
  from: number,
  to: number,
): Placement[] {
  const next = [...arrangement];
  if (from < 0 || from >= next.length) return next;
  next.splice(Math.max(0, Math.min(to, next.length - 1)), 0, ...next.splice(from, 1));

  return next;
}

// Nests the block one level deeper or shallower: never below 0, and never more than one level
// under the block before it, so the first block always stays at 0.
export function nestBlock(
  arrangement: readonly Placement[],
  index: number,
  change: 1 | -1,
): Placement[] {
  const deepest = index > 0 ? arrangement[index - 1].depth + 1 : 0;

  return arrangement.map((item, at) =>
    at === index ? { ...item, depth: Math.max(0, Math.min(item.depth + change, deepest)) } : item,
  );
}

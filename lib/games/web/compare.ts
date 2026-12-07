// The check of World Builder: the learner's world against the sketch, piece by piece. Both are
// snapshots of the same kind of page, measured in the same browser (lib/games/web/snapshot.ts),
// so what is compared is what the eye compares: which pieces there are, inside what, where they
// stand, how big they are and what colour they are painted. Pure, so Node tests it.
//
// It does not fail for what the eye cannot see: a box may be off by up to TOLERANCE pixels, which
// takes in the sub-pixel rounding of any zoom or screen, and a colour by COLOUR_TOLERANCE in each
// channel, which takes in the rounding of colour spaces. The world holds no text, so fonts cannot
// move anything.

export const TOLERANCE = 3;
export const COLOUR_TOLERANCE = 8;

// One element of the world. `key` is its tag and classes, `img.plank`; `parent` is its parent's
// key, or "body" for the world itself. `colour` is its background as [r, g, b, a], a from 0 to
// 255, or null when nothing is painted.
export type Piece = {
  key: string;
  parent: string;
  x: number;
  y: number;
  width: number;
  height: number;
  colour: readonly [number, number, number, number] | null;
};

export type Problem =
  // `count` such pieces are missing from `parent`.
  | { kind: "missing"; piece: string; parent: string; count: number }
  // `count` such pieces are in `parent` and should not be.
  | { kind: "extra"; piece: string; parent: string; count: number }
  // `count` such pieces are in the wrong place in the tree: they belong in `parent`.
  | { kind: "parent"; piece: string; parent: string; count: number }
  // The piece should move by dx, dy pixels.
  | { kind: "place"; piece: string; dx: number; dy: number }
  | {
      kind: "size";
      piece: string;
      width: number;
      height: number;
      targetWidth: number;
      targetHeight: number;
    }
  // `colour` is the sketch's, as #rrggbb, or null when the sketch paints nothing.
  | { kind: "colour"; piece: string; colour: string | null };

export type Comparison = {
  // How many of the sketch's pieces the world has right, of `total`.
  matched: number;
  total: number;
  problems: Problem[];
};

const groupKey = (piece: Piece) => `${piece.parent} > ${piece.key}`;

function groups(pieces: readonly Piece[]): Map<string, Piece[]> {
  const result = new Map<string, Piece[]>();
  for (const piece of pieces) {
    const key = groupKey(piece);
    result.set(key, [...(result.get(key) ?? []), piece]);
  }
  // Pieces alike are told apart by where they stand: left to right, then top to bottom.
  for (const list of result.values()) list.sort((a, b) => a.x - b.x || a.y - b.y);

  return result;
}

const hex = (colour: Piece["colour"]) =>
  colour === null
    ? null
    : `#${colour
        .slice(0, 3)
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`;

function sameColour(actual: Piece["colour"], target: Piece["colour"]): boolean {
  if (actual === null || target === null) return actual === target;

  return actual.every((channel, index) => Math.abs(channel - target[index]) <= COLOUR_TOLERANCE);
}

// What is wrong with one piece that is where it belongs in the tree.
function problemsOf(actual: Piece, target: Piece, tolerance: number): Problem[] {
  const problems: Problem[] = [];
  const dx = Math.round(target.x - actual.x);
  const dy = Math.round(target.y - actual.y);
  if (Math.abs(dx) > tolerance || Math.abs(dy) > tolerance) {
    problems.push({
      kind: "place",
      piece: target.key,
      dx: Math.abs(dx) > tolerance ? dx : 0,
      dy: Math.abs(dy) > tolerance ? dy : 0,
    });
  }
  if (
    Math.abs(target.width - actual.width) > tolerance ||
    Math.abs(target.height - actual.height) > tolerance
  ) {
    problems.push({
      kind: "size",
      piece: target.key,
      width: Math.round(actual.width),
      height: Math.round(actual.height),
      targetWidth: Math.round(target.width),
      targetHeight: Math.round(target.height),
    });
  }
  if (!sameColour(actual.colour, target.colour)) {
    problems.push({ kind: "colour", piece: target.key, colour: hex(target.colour) });
  }

  return problems;
}

export function compareSnapshots(
  actual: readonly Piece[],
  target: readonly Piece[],
  tolerance = TOLERANCE,
): Comparison {
  const actualGroups = groups(actual);
  const targetGroups = groups(target);
  const missing: { piece: string; parent: string; count: number }[] = [];
  const extra: { piece: string; parent: string; count: number }[] = [];
  const problems: Problem[] = [];
  let matched = 0;

  for (const [key, wanted] of targetGroups) {
    const found = actualGroups.get(key) ?? [];
    wanted.forEach((piece, index) => {
      const counterpart = found.at(index);
      if (!counterpart) return;
      const own = problemsOf(counterpart, piece, tolerance);
      // One problem of each kind per kind of piece is enough to say what to fix.
      for (const problem of own) {
        if (!problems.some((known) => known.kind === problem.kind && known.piece === problem.piece))
          problems.push(problem);
      }
      if (own.length === 0) matched += 1;
    });
    if (found.length < wanted.length) {
      missing.push({
        piece: wanted[0].key,
        parent: wanted[0].parent,
        count: wanted.length - found.length,
      });
    }
  }
  for (const [key, found] of actualGroups) {
    const wanted = targetGroups.get(key)?.length ?? 0;
    if (found.length > wanted) {
      extra.push({ piece: found[0].key, parent: found[0].parent, count: found.length - wanted });
    }
  }

  // A piece missing in one place and extra in another is in the wrong place in the tree.
  const moved: Problem[] = [];
  for (const lack of missing) {
    const surplus = extra.find(
      (candidate) => candidate.piece === lack.piece && candidate.count > 0,
    );
    const count = Math.min(lack.count, surplus?.count ?? 0);
    if (surplus && count > 0) {
      moved.push({ kind: "parent", piece: lack.piece, parent: lack.parent, count });
      lack.count -= count;
      surplus.count -= count;
    }
  }
  const structure: Problem[] = [
    ...moved,
    ...missing
      .filter((lack) => lack.count > 0)
      .map((lack) => ({ kind: "missing" as const, ...lack })),
    ...extra
      .filter((surplus) => surplus.count > 0)
      .map((surplus) => ({ kind: "extra" as const, ...surplus })),
  ];

  return { matched, total: target.length, problems: [...structure, ...problems] };
}

// How a piece's key reads to the learner: `img.plank` is `<img class="plank">`.
export function pieceTag(key: string): string {
  if (key === "body") return "<body>";
  const [tag, ...classes] = key.split(".");

  return classes.length === 0 ? `<${tag}>` : `<${tag} class="${classes.join(" ")}">`;
}

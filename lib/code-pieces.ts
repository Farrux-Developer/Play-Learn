import type { EditorState } from "@/lib/editor";

// A mission's code as pieces (docs/superpowers/specs/2026-12-14-playable-games-design.md): the lines
// that its starter lacks, out of order, for someone who has never typed code. The learner puts them
// where they belong; what goes after what is still theirs to work out.

type CodePiece = {
  text: string;
  // How many times the finished code needs it beyond the lines that the starter already has.
  count: number;
  // How many of the starter's own lines read the same.
  given: number;
};

// What the pieces are cut from.
export type CodeTask = { starter: string; solution: string };

const UNIT = "  ";

function countLines(source: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const line of source.split("\n")) {
    const text = line.trim();
    if (text !== "") counts.set(text, (counts.get(text) ?? 0) + 1);
  }

  return counts;
}

// A number from a text, the same everywhere: the pieces' order must not change between visits.
function scatter(text: string): number {
  let hash = 2166136261;
  for (const sign of text) hash = Math.imul(hash ^ (sign.codePointAt(0) ?? 0), 16777619);

  return hash >>> 0;
}

export function piecesOf({ starter, solution }: CodeTask): CodePiece[] {
  const given = countLines(starter);
  const missing = [...countLines(solution)]
    .map(([text, needed]) => {
      const had = Math.min(given.get(text) ?? 0, needed);

      return { text, count: needed - had, given: had };
    })
    .filter(({ count }) => count > 0);
  const mixed = [...missing].sort((one, other) => scatter(one.text) - scatter(other.text));
  // By chance in the right order, they would give the answer away.
  const isInOrder = mixed.length > 1 && mixed.every((piece, index) => piece === missing[index]);

  return isInOrder ? mixed.reverse() : mixed;
}

// Whether a line of the code as it stands has no place in the finished code: it came with the starter
// and a piece is to take its place. A line the learner has written is theirs to judge.
export function isSurplus(task: CodeTask, value: string, at: number): boolean {
  const text = value.split("\n").at(at)?.trim() ?? "";
  if (text === "" || !countLines(task.starter).has(text)) return false;

  return (countLines(value).get(text) ?? 0) > (countLines(task.solution).get(text) ?? 0);
}

// How many of each piece are still to be placed in `value`.
export function piecesLeft(pieces: readonly CodePiece[], value: string): number[] {
  const counts = countLines(value);

  return pieces.map(({ text, count, given }) =>
    Math.max(0, Math.min(count, count + given - (counts.get(text) ?? 0))),
  );
}

const isVoid = (tag: string) => /^(?:img|br|hr|input|meta|link)$/i.test(tag);

// Whether what follows a line goes one step in: after an opening bracket, or a tag left open.
function opens(line: string): boolean {
  if (/[{[(]$/.test(line)) return true;
  const tag = /^<([a-z][\w-]*)\b[^>]*>$/i.exec(line);

  return tag !== null && !line.endsWith("/>") && !isVoid(tag[1]);
}

const closes = (line: string) => /^(?:[}\])]|<\/)/.test(line);

const indentationOf = (line: string) => /^ */.exec(line)?.[0] ?? "";

// The number of the line the cursor is in, from 0.
export const lineAt = (value: string, index: number) =>
  value.slice(0, index).split("\n").length - 1;

// Where the first piece goes while the learner has not chosen a place: the code is read beside the
// finished one as far as the two agree. It is then a line that does not belong there, an empty line
// left for a piece, or the last line that is right.
export function openingLine(task: CodeTask, value: string): number {
  const lines = value.split("\n").map((line) => line.trim());
  const written = (from: number) => lines.findIndex((line, index) => index >= from && line !== "");
  let at = -1;
  for (const wanted of task.solution.split("\n").map((line) => line.trim())) {
    if (wanted === "") continue;
    const next = written(at + 1);
    if (next >= 0 && isSurplus(task, value, next)) return next;
    if (next < 0 || lines[next] !== wanted) break;
    at = next;
  }

  return lines[at + 1] === "" && written(at + 1) >= 0 ? at + 1 : Math.max(at, 0);
}

// Puts a piece under line `at`, or in its place when that line is empty or does not belong, indented
// as the lines round it ask, and leaves the cursor at its end: pieces pressed one after another go
// one under another.
export function placePiece(task: CodeTask, value: string, at: number, text: string): EditorState {
  const lines = value.split("\n");
  const index = Math.min(Math.max(at, 0), lines.length - 1);
  const isReplaced = lines[index].trim() === "" || isSurplus(task, value, index);
  const above = lines
    .slice(0, isReplaced ? index : index + 1)
    .findLast((line) => line.trim() !== "");
  let indentation = above === undefined ? "" : indentationOf(above);
  if (above !== undefined && opens(above.trim())) indentation += UNIT;
  if (closes(text)) indentation = indentation.slice(UNIT.length);
  const placed = indentation + text;
  const next = isReplaced
    ? [...lines.slice(0, index), placed, ...lines.slice(index + 1)]
    : [...lines.slice(0, index + 1), placed, ...lines.slice(index + 1)];
  const row = isReplaced ? index : index + 1;
  const end = next.slice(0, row + 1).join("\n").length;

  return { value: next.join("\n"), start: end, end };
}

// Takes line `at` away; the cursor goes to the end of the line above it.
export function removeLine(value: string, at: number): EditorState {
  const lines = value.split("\n");
  const next = lines.filter((_, index) => index !== at);
  const end = next.slice(0, Math.max(at, 1)).join("\n").length;

  return { value: next.join("\n"), start: end, end };
}

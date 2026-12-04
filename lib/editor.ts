// What the keys of the code editor do to its text.

export type EditorState = {
  value: string;
  // The selection; both are the cursor position when nothing is selected.
  start: number;
  end: number;
};

const UNIT = "  ";

function lineStart(value: string, index: number): number {
  return value.slice(0, index).lastIndexOf("\n") + 1;
}

export function indent({ value, start, end }: EditorState): EditorState {
  if (start === end) {
    const position = start + UNIT.length;

    return {
      value: value.slice(0, start) + UNIT + value.slice(end),
      start: position,
      end: position,
    };
  }
  const first = lineStart(value, start);
  // Every line that the selection touches, but not an empty one after a final newline.
  const block = value.slice(first, end);
  const shifted = block.replace(/^(?=[\s\S])/gm, UNIT);

  return {
    value: value.slice(0, first) + shifted + value.slice(end),
    start: start + UNIT.length,
    end: end + shifted.length - block.length,
  };
}

export function outdent({ value, start, end }: EditorState): EditorState {
  const first = lineStart(value, start);
  const newline = value.indexOf("\n", end);
  const last = newline === -1 ? value.length : newline;
  const removed: number[] = [];
  const shifted = value.slice(first, last).replace(/^ {0,2}/gm, (spaces) => {
    removed.push(spaces.length);
    return "";
  });
  const newStart = Math.max(first, start - (removed[0] ?? 0));
  const total = removed.reduce((sum, count) => sum + count, 0);

  return {
    value: value.slice(0, first) + shifted + value.slice(last),
    start: newStart,
    end: Math.max(newStart, end - total),
  };
}

export function newLine({ value, start, end }: EditorState): EditorState {
  const before = value.slice(0, start);
  const after = value.slice(end);
  const [indentation = ""] = /^ */.exec(before.slice(lineStart(before, before.length))) ?? [];
  const opens = /[{[(]\s*$/.test(before);
  const inner = `\n${indentation}${opens ? UNIT : ""}`;
  // Between a pair of brackets, the closing one goes to a line of its own.
  const closing = opens && /^[}\])]/.test(after) ? `\n${indentation}` : "";
  const position = before.length + inner.length;

  return { value: before + inner + closing + after, start: position, end: position };
}

import { describe, expect, it } from "vitest";
import { indent, newLine, outdent } from "@/lib/editor";

// "|" marks the cursor, and two of them mark a selection.
function state(marked: string) {
  const start = marked.indexOf("|");
  const rest = marked.slice(start + 1);
  const second = rest.indexOf("|");
  const value = marked.replaceAll("|", "");

  return { value, start, end: second === -1 ? start : start + second };
}

function show({ value, start, end }: ReturnType<typeof state>): string {
  const withEnd = start === end ? value : `${value.slice(0, end)}|${value.slice(end)}`;

  return `${withEnd.slice(0, start)}|${withEnd.slice(start)}`;
}

describe("indent", () => {
  it("inserts two spaces at the cursor", () => {
    expect(show(indent(state("a|b")))).toBe("a  |b");
  });

  it("shifts every selected line", () => {
    expect(show(indent(state("x\n|a\nb|\nc")))).toBe("x\n  |a\n  b|\nc");
  });
});

describe("outdent", () => {
  it("removes up to two leading spaces of the line", () => {
    expect(show(outdent(state("    a|")))).toBe("  a|");
    expect(show(outdent(state(" a|")))).toBe("a|");
    expect(show(outdent(state("a|")))).toBe("a|");
  });

  it("shifts every selected line back", () => {
    expect(show(outdent(state("  |a\n  b|")))).toBe("|a\nb|");
  });
});

describe("newLine", () => {
  it("keeps the indentation of the current line", () => {
    expect(show(newLine(state("  let a;|")))).toBe("  let a;\n  |");
  });

  it("indents after an opening bracket", () => {
    expect(show(newLine(state("if (a) {|")))).toBe("if (a) {\n  |");
  });

  it("opens an empty block between brackets", () => {
    expect(show(newLine(state("  f({|})")))).toBe("  f({\n    |\n  })");
  });

  it("replaces the selection", () => {
    expect(show(newLine(state("a|bc|d")))).toBe("a\n|d");
  });
});

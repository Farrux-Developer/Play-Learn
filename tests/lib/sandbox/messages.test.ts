import { describe, expect, it } from "vitest";
import { fill } from "@/lib/sandbox/messages";
import { sandboxMessages } from "@/tests/helpers/messages";

describe("fill", () => {
  it("puts a value in the place that names it", () => {
    expect(fill("Expected: {value}", { value: "3" })).toBe("Expected: 3");
  });

  it("fills every place, a repeated one too", () => {
    expect(fill("{a} and {b}, then {a}", { a: 1, b: "two" })).toBe("1 and two, then 1");
  });

  it("leaves a place it has no value for", () => {
    expect(fill("Expected: {value}", {})).toBe("Expected: {value}");
  });

  it("does not read a value as a message: braces inside it stay", () => {
    expect(fill("Received: {value}", { value: "{value} {other}", other: "x" })).toBe(
      "Received: {value} {other}",
    );
  });

  it("does not take a name from Object.prototype for a value", () => {
    expect(fill("{constructor} {toString}", {})).toBe("{constructor} {toString}");
  });
});

// The sandbox fills its messages itself, in a Web Worker, where nothing knows of plurals or
// number formats.
describe.each(Object.entries(sandboxMessages))("the sandbox's messages in %s", (_, messages) => {
  it("are plain text with names in braces", () => {
    const beyondPlain = Object.entries(messages)
      .filter(([, text]) => /[{}]/.test(text.replaceAll(/\{\w+\}/g, "")))
      .map(([key]) => key);

    expect(beyondPlain).toEqual([]);
  });
});

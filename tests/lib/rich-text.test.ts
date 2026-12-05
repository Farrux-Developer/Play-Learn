import { describe, expect, it } from "vitest";
import { parseRichText } from "@/lib/rich-text";

describe("parseRichText", () => {
  it("splits paragraphs at blank lines and joins wrapped lines", () => {
    expect(parseRichText("Первая\nстрока.\n\nВторая.")).toEqual([
      { type: "paragraph", parts: [{ code: false, text: "Первая строка." }] },
      { type: "paragraph", parts: [{ code: false, text: "Вторая." }] },
    ]);
  });

  it("marks backticked words as code", () => {
    expect(parseRichText("Функция `add` вернёт `a + b`.")).toEqual([
      {
        type: "paragraph",
        parts: [
          { code: false, text: "Функция " },
          { code: true, text: "add" },
          { code: false, text: " вернёт " },
          { code: true, text: "a + b" },
          { code: false, text: "." },
        ],
      },
    ]);
  });

  it("keeps fenced code exactly as written", () => {
    expect(parseRichText("Пример:\n```\nif (a) {\n\n  `b`\n}\n```\nДальше.")).toEqual([
      { type: "paragraph", parts: [{ code: false, text: "Пример:" }] },
      { type: "code", code: "if (a) {\n\n  `b`\n}" },
      { type: "paragraph", parts: [{ code: false, text: "Дальше." }] },
    ]);
  });

  it("reads lines that start with a dash as a list", () => {
    expect(parseRichText("Нужно:\n- раз `x`\n- два\n\nВсё.")).toEqual([
      { type: "paragraph", parts: [{ code: false, text: "Нужно:" }] },
      {
        type: "list",
        items: [
          [
            { code: false, text: "раз " },
            { code: true, text: "x" },
          ],
          [{ code: false, text: "два" }],
        ],
      },
      { type: "paragraph", parts: [{ code: false, text: "Всё." }] },
    ]);
  });

  it("leaves a lone backtick as text", () => {
    expect(parseRichText("Символ ` один")).toEqual([
      { type: "paragraph", parts: [{ code: false, text: "Символ ` один" }] },
    ]);
  });

  it("is empty for empty text", () => {
    expect(parseRichText("  \n ")).toEqual([]);
  });
});

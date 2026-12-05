import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A page downloads Inter's latin-ext file (85 KB) as soon as it shows one character of that subset:
// a Latin letter beyond Latin-1, or a currency sign other than € (₽ among them). Lessons write
// currency in words, such as «руб.».
const latinExt = /[Ā-ɏ₠-₫₭-⃀]/u;

function lessonFiles(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx") || file.endsWith(".ts"))
    .map((file) => path.join(directory, file));
}

describe("lesson text", () => {
  it("uses no character that makes the page download Inter's latin-ext font", () => {
    for (const file of lessonFiles("content/tracks")) {
      const match = latinExt.exec(readFileSync(file, "utf8"));
      expect(match?.[0], file).toBeUndefined();
    }
  });
});

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { tracks } from "@/content";

// The pages preload Inter's latin and cyrillic files, and Space Grotesk's latin file. Text with one
// character of another subset makes the browser download that subset's file as well: Inter's
// latin-ext alone is 85 KB. So lessons write currency in words, such as «руб.», and keep Latin
// letters within Latin-1. Code is set in the system's monospace font, which downloads nothing.
// The ranges are those of Google Fonts' CSS for Inter and Space Grotesk.
type Range = readonly [number, number];
const range = (from: number, to = from): Range => [from, to];

const preloaded: Range[] = [
  // latin
  range(0x0000, 0x00ff),
  range(0x0131),
  range(0x0152, 0x0153),
  range(0x02bb, 0x02bc),
  range(0x02c6),
  range(0x02da),
  range(0x02dc),
  range(0x0304),
  range(0x0308),
  range(0x0329),
  range(0x2000, 0x206f),
  range(0x20ac),
  range(0x2122),
  range(0x2191),
  range(0x2193),
  range(0x2212),
  range(0x2215),
  range(0xfeff),
  range(0xfffd),
  // cyrillic
  range(0x0301),
  range(0x0400, 0x045f),
  range(0x0490, 0x0491),
  range(0x04b0, 0x04b1),
  range(0x2116),
];

const notPreloaded: Range[] = [
  // latin-ext
  range(0x0100, 0x02ff),
  range(0x1d00, 0x1dbf),
  range(0x1e00, 0x1eff),
  range(0x2020),
  range(0x20a0, 0x20c0),
  range(0x2113),
  range(0x2c60, 0x2c7f),
  range(0xa720, 0xa7ff),
  // cyrillic-ext
  range(0x0460, 0x052f),
  range(0x1c80, 0x1c8a),
  range(0x2de0, 0x2dff),
  range(0xa640, 0xa69f),
  range(0xfe2e, 0xfe2f),
  // greek and greek-ext
  range(0x0370, 0x03ff),
  range(0x1f00, 0x1fff),
  // vietnamese, where it reaches beyond latin-ext
  range(0x0300, 0x0323),
];

const within = (ranges: readonly Range[], code: number) =>
  ranges.some(([from, to]) => code >= from && code <= to);

// The characters of `text` that would download a font file of their own.
function fontDownloaders(text: string): string[] {
  return [...new Set(text)].filter((char) => {
    const code = char.codePointAt(0) ?? 0;
    return within(notPreloaded, code) && !within(preloaded, code);
  });
}

// Inline code, and fenced blocks in theory, are set in monospace.
const withoutCode = (text: string) => text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

// The fields of the lesson data that hold code: the rest is shown to the learner as text.
const codeFields = new Set(["code", "starter", "solution", "setup", "check", "html", "css"]);
const codeFieldsOfChecks = new Set(["selector", "property", "value"]);

function proseOf(value: unknown, key = ""): string[] {
  if (typeof value === "string") return codeFields.has(key) ? [] : [withoutCode(value)];
  if (Array.isArray(value)) return value.flatMap((item: unknown) => proseOf(item, key));
  if (typeof value !== "object" || value === null) return [];

  return Object.entries(value).flatMap(([field, item]) =>
    codeFields.has(field) || codeFieldsOfChecks.has(field) ? [] : proseOf(item, field),
  );
}

function sourceFiles(directory: string, extensions: readonly string[]): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => extensions.some((extension) => file.endsWith(extension)))
    .map((file) => path.join(directory, file));
}

describe("fontDownloaders", () => {
  it("finds the ruble sign, a Latin letter beyond Latin-1 and a Greek letter", () => {
    expect(fontDownloaders("Цена: 100 ₽, Šta, π")).toEqual(["₽", "Š", "π"]);
  });

  it("lets Russian text with a stress mark, Latin-1, the euro and typography pass", () => {
    expect(fontDownloaders("За́мок — «café» € № … ×")).toEqual([]);
  });
});

describe("text that the pages show", () => {
  it("in lesson theory downloads no extra font", () => {
    for (const file of sourceFiles("content/tracks", [".mdx"])) {
      expect(fontDownloaders(withoutCode(readFileSync(file, "utf8"))), file).toEqual([]);
    }
  });

  it("in tasks and quizzes downloads no extra font", () => {
    for (const track of tracks) {
      expect(fontDownloaders(proseOf(track).join("\n")), track.slug).toEqual([]);
    }
  });

  it("in the interface downloads no extra font", () => {
    for (const file of sourceFiles("components", [".tsx", ".ts"])) {
      expect(fontDownloaders(readFileSync(file, "utf8")), file).toEqual([]);
    }
    for (const file of sourceFiles("app", [".tsx", ".ts"])) {
      expect(fontDownloaders(readFileSync(file, "utf8")), file).toEqual([]);
    }
  });
});

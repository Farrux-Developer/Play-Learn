import { describe, expect, it } from "vitest";
import { plural } from "@/lib/plural";

const days: [string, string, string] = ["день", "дня", "дней"];

describe("plural", () => {
  it.each([
    [0, "0 дней"],
    [1, "1 день"],
    [2, "2 дня"],
    [4, "4 дня"],
    [5, "5 дней"],
    [11, "11 дней"],
    [14, "14 дней"],
    [21, "21 день"],
    [22, "22 дня"],
    [111, "111 дней"],
    [101, "101 день"],
  ])("agrees the word with %i", (count, text) => {
    expect(plural(count, days)).toBe(text);
  });
});

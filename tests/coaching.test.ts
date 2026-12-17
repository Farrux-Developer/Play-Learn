import { expect, test } from "vitest";
import { automaticHints } from "@/lib/games/coaching";

test("first level helps immediately, later levels allow a retry and never exceed available hints", () => {
  expect(automaticHints(0, 1, 3)).toBe(1);
  expect(automaticHints(1, 1, 3)).toBe(0);
  expect(automaticHints(4, 3, 3)).toBe(2);
  expect(automaticHints(4, 12, 3)).toBe(3);
  expect(automaticHints(0, 2, 0)).toBe(0);
});

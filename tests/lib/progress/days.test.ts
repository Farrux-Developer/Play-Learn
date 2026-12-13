import { describe, expect, it } from "vitest";
import { dayKey, isDayKey } from "@/lib/progress/days";

describe("dayKey", () => {
  it("is the local calendar day, not the UTC one", () => {
    // Built from local parts, so the expectation holds in every time zone.
    expect(dayKey(new Date(2026, 0, 5, 0, 30))).toBe("2026-01-05");
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("isDayKey", () => {
  it("accepts real calendar days only", () => {
    expect(isDayKey("2028-02-29")).toBe(true);
    expect(["2026-02-29", "2026-13-01", "2026-1-5", "today", ""].filter(isDayKey)).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { addDays, dayKey, isDayKey, streakInfo } from "@/lib/progress/streak";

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

describe("addDays", () => {
  it("moves across month and year borders", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("is not shifted by daylight saving changes", () => {
    expect(addDays("2026-03-28", 2)).toBe("2026-03-30");
    expect(addDays("2026-10-24", 2)).toBe("2026-10-26");
  });
});

describe("streakInfo", () => {
  const today = "2026-12-10";

  it("is empty without any activity", () => {
    expect(streakInfo([], today)).toEqual({ current: 0, longest: 0, activeToday: false });
  });

  it("counts consecutive days that end today", () => {
    expect(streakInfo(["2026-12-08", "2026-12-09", "2026-12-10"], today)).toEqual({
      current: 3,
      longest: 3,
      activeToday: true,
    });
  });

  it("survives until the end of the day after the last activity", () => {
    expect(streakInfo(["2026-12-08", "2026-12-09"], today)).toEqual({
      current: 2,
      longest: 2,
      activeToday: false,
    });
  });

  it("is broken by a whole day without activity", () => {
    expect(streakInfo(["2026-12-07", "2026-12-08"], today)).toEqual({
      current: 0,
      longest: 2,
      activeToday: false,
    });
  });

  it("remembers the longest run, whatever the order and repeats of the days", () => {
    const days = ["2026-12-10", "2026-11-03", "2026-11-01", "2026-11-02", "2026-11-02"];

    expect(streakInfo(days, today)).toEqual({ current: 1, longest: 3, activeToday: true });
  });

  it("ignores days after today, as a wrong clock may record them", () => {
    expect(streakInfo(["2026-12-10", "2026-12-12"], today)).toMatchObject({ current: 1 });
  });
});

import { describe, expect, it } from "vitest";
import { rankForLevel, ranks } from "@/lib/progress/rank";

describe("ranks", () => {
  it("start with a novice at level 0 and climb in order", () => {
    expect(ranks[0]).toEqual({ rank: "novice", from: 0 });
    const starts = ranks.map(({ from }) => from);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });

  it("name the stretch of levels a learner is in", () => {
    expect(rankForLevel(0)).toBe("novice");
    expect(rankForLevel(1)).toBe("apprentice");
    expect(rankForLevel(4)).toBe("junior");
    expect(rankForLevel(6)).toBe("middle");
    expect(rankForLevel(9)).toBe("pro");
    expect(rankForLevel(40)).toBe("pro");
  });
});

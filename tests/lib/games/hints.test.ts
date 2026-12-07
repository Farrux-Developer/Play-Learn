import { describe, expect, it } from "vitest";
import { hintPrice, stageHintId, stageReward } from "@/lib/games/hints";
import { emptyProgress } from "@/lib/progress/data";
import { openLastHint, winGameLevel, winWorldLevel } from "@/lib/progress/rules";
import { totalXp } from "@/lib/progress/xp";

const at = new Date("2026-12-08T10:00:00.000Z");

describe("a stage's hints", () => {
  it("are free, but for the third, which costs 20 XP", () => {
    const progress = emptyProgress();
    expect(hintPrice(progress, "web", 2, 1)).toBe(0);
    expect(hintPrice(progress, "web", 2, 2)).toBe(0);
    expect(hintPrice(progress, "web", 2, 3)).toBe(20);
  });

  it("cost nothing more once paid, or on a stage already won", () => {
    const paid = openLastHint(emptyProgress(), "quest-web-2", stageHintId("web", 2), at);
    expect(hintPrice(paid, "web", 2, 3)).toBe(0);

    const won = winGameLevel(emptyProgress(), "quest-web-2", at);
    expect(hintPrice(won, "web", 2, 3)).toBe(0);
    // Opened after the win, the hint leaves no trace.
    expect(openLastHint(won, "quest-web-2", stageHintId("web", 2), at)).toBe(won);
  });
});

describe("the price of the third hint", () => {
  it("comes off that stage's reward: 40 less 20", () => {
    const paid = openLastHint(emptyProgress(), "quest-web-2", stageHintId("web", 2), at);
    expect(stageReward(paid, "web", 2)).toBe(20);
    expect(totalXp(winGameLevel(paid, "quest-web-2", at))).toBe(20);
  });

  it("never comes off another stage, another island, a world or a lesson", () => {
    let progress = emptyProgress();
    progress = winGameLevel(progress, "quest-web-1", at);
    progress = winGameLevel(progress, "quest-ai-2", at);
    progress = winWorldLevel(progress, "world-web-bridge", at);
    const earned = totalXp(progress);
    expect(earned).toBe(40 + 40 + 60);

    // Paid on web's stage 2, not won yet: nothing earned is touched.
    progress = openLastHint(progress, "quest-web-2", stageHintId("web", 2), at);
    expect(totalXp(progress)).toBe(earned);
    expect(stageReward(progress, "web", 1)).toBe(40);
    expect(stageReward(progress, "ai", 2)).toBe(40);

    // Won: only stage 2's own reward is smaller.
    progress = winGameLevel(progress, "quest-web-2", at);
    expect(totalXp(progress)).toBe(earned + 20);
  });

  it("never takes a stage below 0, and the boss (stage 4) follows the same rule", () => {
    // Two paid hints on one stage (a stage with two challenges) take its whole reward, no more.
    const twice = {
      ...emptyProgress(),
      completedGameLevels: { "quest-web-4": at.toISOString(), "quest-web-1": at.toISOString() },
      openedHints: {
        "quest-web-4-1": at.toISOString(),
        "quest-web-4-2": at.toISOString(),
        "quest-web-4-3": at.toISOString(),
      },
    };
    expect(stageReward(twice, "web", 4)).toBe(0);
    expect(totalXp(twice)).toBe(40);
  });

  it("is charged to the stage whose id the hint extends, and to no other", () => {
    const progress = {
      ...emptyProgress(),
      completedGameLevels: { "quest-web-1": at.toISOString() },
      // Stage 1's id is a prefix of this text, but it is not a hint of stage 1.
      openedHints: { "quest-web-1-extra": at.toISOString(), "quest-web-12-1": at.toISOString() },
    };
    expect(totalXp(progress)).toBe(40);
  });
});

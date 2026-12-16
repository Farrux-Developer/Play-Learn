import { describe, expect, it } from "vitest";
import { workshopMissions } from "@/content/games/workshop";
import { deckLevel } from "@/lib/games/workshop/deck";
import { deckShow, watchPose } from "@/lib/games/workshop/view";

const boss = workshopMissions.find((mission) => mission.kind === "boss");
const level = boss && deckLevel(boss.sample);

describe("the camera of World Workshop", () => {
  it("has a level to look at", () => {
    expect(level).toBeDefined();
  });

  it("stands the level low on a wide screen, and in the middle of a tall one", () => {
    if (!level) return;
    const show = deckShow(level);
    const wide = watchPose(show, 4, 1.6);
    const tall = watchPose(show, 4, 0.46);
    // How much of the ground's side of the picture lies under the level, half the height being 1.
    const half = (pose: typeof wide) =>
      Math.hypot(...pose.position.map((value, axis) => value - pose.target[axis])) *
      Math.tan((pose.fov * Math.PI) / 360);

    expect(wide.target[1] / half(wide)).toBeGreaterThan(0.5);
    expect(tall.target[1] / half(tall)).toBeLessThan(0.5);
  });

  it("looks no farther than the level when it follows the runner to its end", () => {
    if (!level) return;
    const { target } = watchPose(deckShow(level), 1000, 1.6);
    expect(target[0]).toBeLessThanOrEqual(level.width);
  });
});

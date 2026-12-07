import { describe, expect, it } from "vitest";
import { GAME_LEVELS } from "@/lib/game/ids";
import {
  CHARACTER_HALF_HEIGHT,
  STEP_SECONDS,
  gapBetween,
  groundUnder,
  jumpHeight,
  jumpReach,
  platformTop,
  platformVelocity,
  surfaceBelow,
} from "@/lib/game/motion";
import { stageRules } from "@/lib/game/session";
import { BLOCK_SIZE, type Stage, isOnPlate, stageAt, stages } from "@/lib/game/stages";

// How much of a jump's reach a level may ask for: a fifth is left to spare.
const SPARE = 0.8;

describe("the jump", () => {
  it("rises 1.6 metres and carries 4 metres on the flat", () => {
    expect(jumpHeight()).toBe(1.6);
    expect(jumpReach(0)).toBe(4);
  });

  it("carries less far onto a higher floor, and nowhere onto one out of reach", () => {
    expect(jumpReach(1)).toBeLessThan(jumpReach(0));
    expect(jumpReach(1)).toBeGreaterThan(3);
    expect(jumpReach(1.7)).toBe(0);
  });
});

describe("moving platforms", () => {
  const mover = {
    x: 1,
    z: 2,
    top: 3,
    width: 2,
    depth: 2,
    move: { axis: "x", distance: 4, period: 8 },
  } as const;

  it("swing around their resting place, half the distance each way", () => {
    expect(platformTop(mover, 0)).toEqual({ x: 1, y: 3, z: 2 });
    expect(platformTop(mover, 2).x).toBe(3);
    expect(platformTop(mover, 6).x).toBe(-1);
  });

  it("report the velocity that matches how they move", () => {
    const before = platformTop(mover, 1).x;
    const after = platformTop(mover, 1 + STEP_SECONDS).x;
    const measured = (after - before) / STEP_SECONDS;

    expect(Math.abs(platformVelocity(mover, 1).x - measured)).toBeLessThan(0.05);
    expect(platformVelocity(mover, 1).y).toBe(0);
  });

  it("stay still when they do not move", () => {
    const still = { x: 0, z: 0, top: 0, width: 2, depth: 2 };

    expect(platformTop(still, 7)).toEqual({ x: 0, y: 0, z: 0 });
    expect(platformVelocity(still, 7)).toEqual({ x: 0, y: 0, z: 0 });
  });
});

describe("the ground under the character", () => {
  const stage = stageAt(2);
  const standingAt = (x: number, feet: number, z: number) => ({
    x,
    y: feet + CHARACTER_HALF_HEIGHT,
    z,
  });

  it("is the platform it stands on", () => {
    expect(groundUnder(stage, 0, standingAt(0, 0, 0))?.platform).toBe(stage.platforms[0]);
  });

  it("is nothing in the air or beside a platform", () => {
    expect(groundUnder(stage, 0, standingAt(0, 1, 0))).toBeUndefined();
    expect(groundUnder(stage, 0, standingAt(20, 0, 0))).toBeUndefined();
  });

  it("carries the velocity of a moving platform", () => {
    const mover = stage.platforms[1];
    const top = platformTop(mover, 0);

    expect(groundUnder(stage, 0, standingAt(top.x, top.y, top.z))?.velocity.z).toBeGreaterThan(1);
  });

  it("leaves out a platform that is not solid: a bridge not yet raised", () => {
    const bridge = stage.platforms[3];
    const centre = standingAt(bridge.x, bridge.top, bridge.z);

    expect(groundUnder(stage, 0, centre)?.platform).toBe(bridge);
    expect(groundUnder(stage, 0, centre, (index) => index !== 3)).toBeUndefined();
  });
});

// Whether a jump from platform `from` to platform `to` comes within reach at some moment of a
// minute (moving platforms come and go), with a fifth to spare.
function isReachable(stage: Stage, from: number, to: number): boolean {
  for (let seconds = 0; seconds < 60; seconds += 0.1) {
    const gap = gapBetween(stage.platforms[from], stage.platforms[to], seconds);
    if (gap.rise <= jumpHeight() * SPARE && gap.distance <= jumpReach(gap.rise) * SPARE) {
      return true;
    }
  }

  return false;
}

// The platform a spot rests over, if it is one that does not move.
const stillPlatformUnder = (stage: Stage, spot: { x: number; z: number }) =>
  stage.platforms.find(
    (platform) =>
      !platform.move &&
      Math.abs(spot.x - platform.x) < platform.width / 2 &&
      Math.abs(spot.z - platform.z) < platform.depth / 2,
  );

describe("the surface below", () => {
  const stage = stageAt(1);

  it("is the top of the highest platform under the point, never one above it", () => {
    expect(surfaceBelow(stage, 0, { x: 7, y: 5, z: -15 })).toBe(1.5);
    expect(surfaceBelow(stage, 0, { x: 7, y: 1.2, z: -8 })).toBe(1);
    expect(surfaceBelow(stage, 0, { x: 7, y: 0.5, z: -8 })).toBeUndefined();
  });

  it("is nothing over the void, or over a platform that is not solid", () => {
    expect(surfaceBelow(stage, 0, { x: 30, y: 5, z: 0 })).toBeUndefined();
    expect(surfaceBelow(stage, 0, { x: 0, y: 5, z: 0 }, (index) => index !== 0)).toBeUndefined();
  });
});

describe("stages", () => {
  it("are three, with one module for each the rules ask", () => {
    expect(stages).toHaveLength(GAME_LEVELS);
    expect(stages.map((stage) => stage.modules.length)).toEqual(
      stageRules.map((rules) => rules.modules),
    );
  });

  it("grow harder: more moving platforms each time", () => {
    const movers = stages.map(
      (stage) => stage.platforms.filter((platform) => platform.move).length,
    );

    expect(movers).toEqual([0, 2, 3]);
  });

  it("start the robot on the first platform and end at the portal on the last", () => {
    for (const stage of stages) {
      const centre = { ...stage.start, y: stage.start.y + CHARACTER_HALF_HEIGHT };

      expect(groundUnder(stage, 0, centre)?.platform).toBe(stage.platforms[0]);
      expect(stage.route[0]).toBe(0);
      expect(stage.route.at(-1)).toBe(stage.platforms.length - 1);
      expect(stage.fallLine).toBeLessThan(Math.min(...stage.platforms.map((p) => p.top)) - 2);
      expect(stillPlatformUnder(stage, stage.portal)).toBe(stage.platforms.at(-1));
    }
  });

  it("keep every module above a platform that does not move", () => {
    for (const stage of stages) {
      for (const spot of stage.modules) {
        const under = stillPlatformUnder(stage, spot);

        expect(under).toBeDefined();
        expect(spot.y - (under?.top ?? 0)).toBeCloseTo(1);
      }
    }
  });

  it("can be finished: every jump of the route is within reach, with a fifth to spare", () => {
    for (const [number, stage] of stages.entries()) {
      for (const [step, from] of stage.route.slice(0, -1).entries()) {
        const to = stage.route[step + 1];

        expect(isReachable(stage, from, to), `stage ${number + 1}: ${from} to ${to}`).toBe(true);
      }
    }
  });
});

describe("the puzzle of stage 2", () => {
  const stage = stageAt(2);
  const puzzle = stage.puzzle;
  if (!puzzle) throw new Error("Stage 2 should have a puzzle.");
  const bridgeAt = stage.route.indexOf(puzzle.bridge);

  it("is only on stage 2, and its bridge is on the route", () => {
    expect(stages.map((candidate) => candidate.puzzle !== undefined)).toEqual([false, true, false]);
    expect(bridgeAt).toBeGreaterThan(0);
    expect(bridgeAt).toBeLessThan(stage.route.length - 1);
  });

  it("cannot be skipped: without the bridge the gap is out of reach", () => {
    const before = stage.route[bridgeAt - 1];
    const after = stage.route[bridgeAt + 1];

    expect(isReachable(stage, before, after)).toBe(false);
  });

  it("puts the block and the plate on the platform before the bridge, apart from each other", () => {
    const before = stage.platforms[stage.route[bridgeAt - 1]];

    expect(stillPlatformUnder(stage, puzzle.block)).toBe(before);
    expect(stillPlatformUnder(stage, puzzle.plate)).toBe(before);
    expect(puzzle.block.y).toBe(before.top);
    expect(isOnPlate(puzzle, puzzle.block)).toBe(false);
    expect(isOnPlate(puzzle, puzzle.plate)).toBe(true);
    // There is room behind the block to push it from.
    expect(Math.abs(puzzle.block.z - (before.z + before.depth / 2))).toBeGreaterThan(BLOCK_SIZE);
  });

  it("keeps the modules clear of the block's way to the plate", () => {
    for (const spot of stage.modules) {
      expect(Math.abs(spot.x - puzzle.block.x)).toBeGreaterThan(BLOCK_SIZE + 1);
    }
  });
});

describe("the bug monster", () => {
  it("stands on the last platform of stage 3 only, before the portal", () => {
    expect(stages.map((stage) => stage.boss !== undefined)).toEqual([false, false, true]);
    const stage = stageAt(3);
    const boss = stage.boss;
    if (!boss) throw new Error("Stage 3 should have a boss.");

    expect(stillPlatformUnder(stage, boss)).toBe(stage.platforms.at(-1));
    expect(boss.z).toBeGreaterThan(stage.portal.z);
  });
});

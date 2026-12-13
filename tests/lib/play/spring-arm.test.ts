import { describe, expect, it } from "vitest";
import {
  ARM,
  type Arm,
  armDirection,
  armOffset,
  groundWay,
  landingTrauma,
  lookBy,
  restingArm,
  shakeArm,
  stepArm,
  zoomBy,
} from "@/lib/play/spring-arm";

const run = (arm: Arm, free: number, seconds: number, dt = 1 / 60) => {
  for (let step = 0; step < Math.round(seconds / dt); step += 1) stepArm(arm, free, 0, dt);
};

describe("the camera's arm", () => {
  it("keeps its angle and its length within their limits", () => {
    const arm = restingArm();
    lookBy(arm, 0, 10_000, false);
    zoomBy(arm, 100);
    run(arm, 100, 3);
    expect(arm.pitch).toBeCloseTo(ARM.pitch.max, 3);
    expect(arm.reach).toBeCloseTo(ARM.length.max, 2);

    lookBy(arm, 0, -10_000, false);
    zoomBy(arm, 0.001);
    run(arm, 100, 3);
    expect(arm.pitch).toBeCloseTo(ARM.pitch.min, 3);
    expect(arm.reach).toBeCloseTo(ARM.length.min, 2);
  });

  it("looks the other way up and down when the axis is inverted", () => {
    const [plain, inverted] = [restingArm(), restingArm()];
    lookBy(plain, 0, 40, false);
    lookBy(inverted, 0, 40, true);

    expect(plain.wantedPitch).toBeGreaterThan(ARM.pitch.rest);
    expect(inverted.wantedPitch).toBeLessThan(ARM.pitch.rest);
  });

  it("is never longer than the wall leaves it, and comes back slowly", () => {
    const arm = restingArm();
    stepArm(arm, 2, 0, 1 / 60);
    expect(arm.reach).toBeLessThanOrEqual(2);

    stepArm(arm, 100, 0, 1 / 60);
    expect(arm.reach).toBeLessThan(2.6);
    run(arm, 100, 3);
    expect(arm.reach).toBeCloseTo(ARM.length.rest, 1);
  });

  it("follows the same way at any frame rate", () => {
    const [slow, fast] = [restingArm(), restingArm()];
    for (const arm of [slow, fast]) lookBy(arm, 200, 0, false);
    run(slow, 100, 0.2, 1 / 30);
    run(fast, 100, 0.2, 1 / 120);

    expect(slow.yaw).toBeCloseTo(fast.yaw, 6);
  });

  it("shakes after a hard landing only, dies away, and stays still when it is switched off", () => {
    expect(landingTrauma(8)).toBe(0);
    expect(landingTrauma(30)).toBe(1);
    const arm = restingArm();
    shakeArm(arm, 1);
    const on = armOffset(arm, 0, 0.5, { hasSway: true, hasShake: true });
    const off = armOffset(arm, 0, 0.5, { hasSway: true, hasShake: false });
    expect(Math.hypot(on.side, on.up)).toBeGreaterThan(0.01);
    expect(Math.hypot(off.side, off.up)).toBe(0);

    run(arm, 100, 1);
    expect(arm.trauma).toBe(0);
  });

  it("turns a push of the stick into a way on the ground away from the camera", () => {
    for (const yaw of [0, 0.7, 2, -1.3]) {
      const back = armDirection({ yaw, pitch: 0 });
      const way = groundWay(yaw, 0, 1);
      expect(way.x).toBeCloseTo(-back.x);
      expect(way.z).toBeCloseTo(-back.z);
      const right = groundWay(yaw, 1, 0);
      expect(right.x * way.x + right.z * way.z).toBeCloseTo(0);
    }
    expect(groundWay(0, 1, 0).x).toBeCloseTo(1);
  });
});

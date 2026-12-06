import { describe, expect, it } from "vitest";
import {
  cardPose,
  frontIndex,
  QUARTER,
  rotationFor,
  SLOTS,
  slotAngle,
  slotPosition,
  stepRotation,
} from "@/lib/hero/ring";

describe("the carousel's ring", () => {
  it("puts slot 0 in front and slot 1 on the right", () => {
    const [frontX, , frontZ] = slotPosition(slotAngle(0, 0));
    const [rightX, , rightZ] = slotPosition(slotAngle(1, 0));

    expect(frontX).toBeCloseTo(0);
    expect(frontZ).toBeGreaterThan(0);
    expect(rightX).toBeGreaterThan(0);
    expect(rightZ).toBeCloseTo(0);
  });

  it("knows which slot is in front, however far it has turned", () => {
    expect(frontIndex(0)).toBe(0);
    expect(frontIndex(-QUARTER)).toBe(1);
    expect(frontIndex(QUARTER)).toBe(3);
    expect(frontIndex(-QUARTER * 2 - 0.3)).toBe(2);
    expect(frontIndex(-2 * Math.PI * 5 - QUARTER)).toBe(1);
  });

  it("turns to a slot the short way round", () => {
    for (let index = 0; index < SLOTS; index += 1) {
      for (const from of [0, 7.3, -12.1]) {
        const to = rotationFor(index, from);

        expect(frontIndex(to)).toBe(index);
        expect(Math.abs(to - from)).toBeLessThanOrEqual(Math.PI + 1e-9);
      }
    }
  });

  it("steps one slot at a time, from the nearest whole slot", () => {
    expect(frontIndex(stepRotation(0, 1))).toBe(1);
    expect(frontIndex(stepRotation(0, -1))).toBe(3);
    expect(frontIndex(stepRotation(-0.2, 1))).toBe(1);
  });

  it("draws the front card largest and in the middle, and the back one smallest", () => {
    const front = cardPose(slotAngle(0, 0));
    const right = cardPose(slotAngle(1, 0));
    const back = cardPose(slotAngle(2, 0));
    const left = cardPose(slotAngle(3, 0));

    expect(front.x).toBeCloseTo(0.5);
    expect(front.scale).toBeGreaterThan(right.scale);
    expect(right.scale).toBeGreaterThan(back.scale);
    expect(right.x).toBeGreaterThan(0.5);
    expect(left.x).toBeLessThan(0.5);
    expect(right.scale).toBeCloseTo(left.scale);
    expect(front.depth).toBe(1);
    expect(back.depth).toBeCloseTo(0);
    // Further back is higher up, as seen from above.
    expect(back.y).toBeLessThan(front.y);
  });

  it("keeps every card on the stage", () => {
    for (let step = 0; step < 64; step += 1) {
      const { x, y } = cardPose((step / 64) * 2 * Math.PI);

      expect(x).toBeGreaterThan(0.1);
      expect(x).toBeLessThan(0.9);
      expect(y).toBeGreaterThan(0.1);
      expect(y).toBeLessThan(0.9);
    }
  });
});

import { describe, expect, it } from "vitest";
import {
  advanceSpin,
  aimSpin,
  createSpin,
  dragSpin,
  grabSpin,
  releaseSpin,
  SPIN,
  type Spin,
} from "@/lib/hero/spin";

const free = { still: false, held: false };

function run(spin: Spin, seconds: number, conditions = free): Spin {
  let current = spin;
  for (let elapsed = 0; elapsed < seconds; elapsed += 1 / 60) {
    current = advanceSpin(current, 1 / 60, conditions);
  }

  return current;
}

describe("the ring's spin", () => {
  it("turns slowly by itself: a full turn takes more than 30 seconds", () => {
    const after = run(createSpin(), 10);

    expect(after.rotation).toBeLessThan(0);
    expect(Math.abs(after.rotation)).toBeLessThan((2 * Math.PI * 10) / 30);
  });

  it("stands still for visitors who prefer less motion, and while something holds it", () => {
    expect(run(createSpin(), 2, { still: true, held: false }).rotation).toBe(0);
    expect(Math.abs(run(createSpin(), 3, { still: false, held: true }).velocity)).toBeLessThan(
      0.001,
    );
  });

  it("follows a drag and keeps its pace for a while after it is let go", () => {
    let spin = grabSpin(createSpin());
    for (let frame = 0; frame < 6; frame += 1) spin = dragSpin(spin, 0.02, 1 / 60);
    const dragged = spin.rotation;
    spin = releaseSpin(spin);

    expect(dragged).toBeCloseTo(6 * 0.02 * SPIN.drag);
    expect(spin.velocity).toBeGreaterThan(1);
    expect(spin.velocity).toBeLessThanOrEqual(SPIN.maxVelocity);

    const coasting = run(spin, 0.3);
    expect(coasting.rotation).toBeGreaterThan(dragged);
    // The fling fades, and the ring waits before it turns by itself again.
    expect(Math.abs(run(spin, 3).velocity)).toBeLessThan(0.05);
    expect(run(spin, SPIN.resumeAfter + 3).velocity).toBeLessThan(0);
  });

  it("does not move by itself while it is held by a finger", () => {
    const spin = grabSpin(createSpin(1));

    expect(run(spin, 1).rotation).toBe(1);
  });

  it("reaches a chosen rotation and stops there", () => {
    const aimed = aimSpin(createSpin(), 1.2);

    expect(run(aimed, 0.25).rotation).toBeGreaterThan(1);
    expect(run(aimed, 1.5)).toMatchObject({ rotation: 1.2, target: null });
    expect(advanceSpin(aimed, 1 / 60, { still: true, held: false }).rotation).toBe(1.2);
  });
});

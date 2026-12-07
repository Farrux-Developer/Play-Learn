import { describe, expect, it } from "vitest";
import {
  type Course,
  type Rules,
  controls,
  missOf,
  movement,
  reachedGoal,
  simulate,
} from "@/lib/games/game-dev/physics";

const flat: Course = {
  platforms: [{ left: 0, right: 20, top: 1 }],
  beams: [],
  start: { x: 1, y: 1 },
  brakeAt: 5,
  goal: { platform: 0, left: 6, right: 9 },
};

const earth: Rules = { gravity: 9.8, jump: 7, run: 4, friction: 5 };

describe("simulate", () => {
  it("is deterministic: the same course and rules give the same run", () => {
    expect(simulate(flat, movement(earth))).toEqual(simulate(flat, movement(earth)));
  });

  it("brakes at the line and comes to rest where friction says", () => {
    const run = simulate(flat, movement(earth));
    expect(run.ending).toBe("stopped");
    expect(run.platform).toBe(0);
    // From 4 m/s at 5 m/s² the slide is 4² / (2 × 5) = 1.6 m, past the line at 5.
    expect(run.x).toBeGreaterThan(5 + 1.5);
    expect(run.x).toBeLessThan(5 + 1.8);
    expect(reachedGoal(flat, run)).toBe(true);
    expect(missOf(flat, run)).toBe(0);
  });

  it("lets the robot fall off the end of a platform", () => {
    const run = simulate(flat, movement({ ...earth, friction: 0 }));
    expect(run.ending).toBe("fell");
    expect(run.x).toBeGreaterThan(20);
    expect(reachedGoal(flat, run)).toBe(false);
  });

  it("lands a jump from above and stops a run into a wall", () => {
    const step: Course = {
      platforms: [
        { left: 0, right: 4, top: 1 },
        { left: 4, right: 12, top: 1.5 },
      ],
      beams: [],
      start: { x: 1, y: 1 },
      jumpAt: 3,
      brakeAt: 6,
      goal: { platform: 1, left: 6, right: 12 },
    };
    const jumped = simulate(step, movement(earth));
    expect(jumped.jumpedFrom).toBeGreaterThanOrEqual(3);
    expect(jumped.landedAt).not.toBeNull();
    expect(jumped.ending).toBe("stopped");
    expect(jumped.platform).toBe(1);

    const walked = simulate({ ...step, jumpAt: undefined }, movement(earth));
    expect(walked.x).toBeCloseTo(4 - 0.3);
    expect(walked.ending).toBe("timeout");
  });

  it("marks a bump on a beam", () => {
    const low: Course = {
      ...flat,
      beams: [{ left: 2, right: 4, bottom: 2.5, top: 3 }],
      jumpAt: 2,
    };
    const run = simulate(low, movement(earth));
    expect(run.bonked).toBe(true);
    expect(reachedGoal(low, run)).toBe(false);
  });

  it("ends a run whose numbers stop being numbers", () => {
    const run = simulate(flat, (body) => {
      body.x = Number.NaN;
    });
    expect(run.ending).toBe("broken");
    expect(missOf(flat, run)).toBe(Infinity);
  });

  it("ends a run that flies off", () => {
    const run = simulate(flat, (body, _input, dt) => {
      body.y += 50 * dt;
    });
    expect(run.ending).toBe("flew");
  });

  it("keeps only the position and the speeds of what the move does to the body", () => {
    const run = simulate(flat, (body, input, dt) => {
      movement(earth)(body, input, dt);
      Object.assign(body, { onGround: false, extra: 1 });
    });
    expect(run.ending).toBe("stopped");
  });
});

describe("controls", () => {
  it("leaves the moving to the step it is given", () => {
    const still = simulate(
      flat,
      controls(earth, () => undefined),
    );
    expect(still.x).toBe(flat.start.x);
    const moved = simulate(
      flat,
      controls(earth, (body, dt) => {
        body.x += body.vx * dt;
      }),
    );
    expect(moved.x).toBeGreaterThan(5);
  });
});

import { describe, expect, it } from "vitest";
import {
  type CharacterInput,
  type CharacterState,
  planStep,
  settleStep,
  stillCharacter,
} from "@/lib/play/character";
import { CHARACTER, DEFAULT_TUNING, PHYSICS } from "@/lib/play/physics";

const idle: CharacterInput = { x: 0, z: 0, isJumpPressed: false, isJumpHeld: false };
const jump: CharacterInput = { ...idle, isJumpPressed: true, isJumpHeld: true };
const held: CharacterInput = { ...idle, isJumpHeld: true };

const standing = (): CharacterState => ({ ...stillCharacter(), isGrounded: true, sinceGround: 0 });

// Jumps from flat ground at height 0 and returns the highest point.
function topOfJump(dt: number, holdFor: number) {
  const state = standing();
  let y = 0;
  let top = 0;
  for (let time = 0; time < 2; time += dt) {
    const input = time === 0 ? jump : time < holdFor ? held : idle;
    const wish = planStep(state, input, DEFAULT_TUNING, dt);
    const next = Math.max(0, y + wish.y);
    settleStep(state, wish, { ...wish, y: next - y }, next === 0);
    y = next;
    top = Math.max(top, y);
  }

  return top;
}

// Steps in the air for `seconds`, as after walking off an edge.
function fallFor(state: CharacterState, seconds: number) {
  for (let time = 0; time < seconds - 1e-9; time += PHYSICS.step) {
    const wish = planStep(state, idle, DEFAULT_TUNING, PHYSICS.step);
    settleStep(state, wish, wish, false);
  }
}

describe("a jump", () => {
  it("reaches its height whatever the step is", () => {
    for (const dt of [1 / 30, 1 / 60, 1 / 120]) {
      expect(topOfJump(dt, 2)).toBeCloseTo(DEFAULT_TUNING.jumpHeight, 1);
    }
  });

  it("is lower when the key is let go early", () => {
    const short = topOfJump(PHYSICS.step, 0.08);

    expect(short).toBeGreaterThan(0.4);
    expect(short).toBeLessThan(DEFAULT_TUNING.jumpHeight * 0.75);
  });

  it("still starts within the coyote time after an edge, and not later", () => {
    const soon = standing();
    fallFor(soon, 0.08);
    expect(planStep(soon, jump, DEFAULT_TUNING, PHYSICS.step).jumped).toBe(true);

    const late = standing();
    fallFor(late, CHARACTER.coyote + 0.05);
    expect(planStep(late, jump, DEFAULT_TUNING, PHYSICS.step).jumped).toBe(false);
  });

  it("asked for just before landing starts on landing", () => {
    for (const [early, expected] of [
      [0.06, true],
      [0.2, false],
    ] as const) {
      const state = standing();
      fallFor(state, 0.4);
      let wish = planStep(state, jump, DEFAULT_TUNING, PHYSICS.step);
      expect(wish.jumped).toBe(false);
      settleStep(state, wish, wish, false);
      fallFor(state, early);
      wish = planStep(state, idle, DEFAULT_TUNING, PHYSICS.step);
      settleStep(state, wish, { ...wish, y: 0 }, true);
      wish = planStep(state, held, DEFAULT_TUNING, PHYSICS.step);

      expect(wish.jumped, String(early)).toBe(expected);
    }
  });

  it("cannot be taken twice in the air", () => {
    const state = standing();
    expect(planStep(state, jump, DEFAULT_TUNING, PHYSICS.step).jumped).toBe(true);
    expect(planStep(state, jump, DEFAULT_TUNING, PHYSICS.step).jumped).toBe(false);
  });
});

describe("the ground and the ceiling", () => {
  it("report the speed of a landing once", () => {
    const state = standing();
    fallFor(state, 0.5);
    const wish = planStep(state, idle, DEFAULT_TUNING, PHYSICS.step);

    expect(settleStep(state, wish, { ...wish, y: 0 }, true)).toBeGreaterThan(8);
    const next = planStep(state, idle, DEFAULT_TUNING, PHYSICS.step);
    expect(settleStep(state, next, { ...next, y: 0 }, true)).toBe(0);
  });

  it("end a rise that meets a ceiling, and leave the speed along the ground", () => {
    const state = { ...standing(), vx: 3 };
    const wish = planStep(state, { ...jump, x: 1 }, DEFAULT_TUNING, PHYSICS.step);
    settleStep(state, wish, { x: 0, y: 0, z: 0 }, false);

    expect(state.vx).toBeGreaterThan(3);
    expect(state.vy).toBe(0);
  });
});

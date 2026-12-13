// The rules of the engine's character, without Rapier: what it wants to do in one fixed step, and
// what it learns from what the world let it do. lib/play/character-driver.ts puts them to work in a
// world, the scene's or a test's, so a jump is the same jump everywhere.
import { CHARACTER, type PhysicsTuning } from "@/lib/play/physics";

type Move = { x: number; y: number; z: number };

export type CharacterState = {
  vx: number;
  vy: number;
  vz: number;
  isGrounded: boolean;
  // Seconds since it last stood on something, and since a jump was last asked for.
  sinceGround: number;
  sinceJumpAsked: number;
  // It left the ground by jumping, not by walking off an edge.
  isJumping: boolean;
};

export type CharacterInput = {
  // The way to go in the world's plane, at most 1 long.
  x: number;
  z: number;
  // The key went down since the last step, and is down now.
  isJumpPressed: boolean;
  isJumpHeld: boolean;
};

export const stillCharacter = (): CharacterState => ({
  vx: 0,
  vy: 0,
  vz: 0,
  isGrounded: false,
  sinceGround: Number.POSITIVE_INFINITY,
  sinceJumpAsked: Number.POSITIVE_INFINITY,
  isJumping: false,
});

// The speed that carries a jump to its height: v² = 2gh.
function jumpSpeed({ gravity, jumpHeight }: PhysicsTuning): number {
  return Math.sqrt(2 * gravity * jumpHeight);
}

// How far `rate` closes a gap in `dt` seconds, the same whatever the steps are.
export function approach(from: number, to: number, rate: number, dt: number): number {
  return to + (from - to) * Math.exp(-rate * dt);
}

// One step's wish: the state's speeds are brought up to date in place, and the way it wants to move
// is returned. `jumped` says that this step started a jump.
export function planStep(
  state: CharacterState,
  input: CharacterInput,
  tuning: PhysicsTuning,
  dt: number,
): Move & { jumped: boolean } {
  state.sinceGround = state.isGrounded ? 0 : state.sinceGround + dt;
  state.sinceJumpAsked = input.isJumpPressed ? 0 : state.sinceJumpAsked + dt;

  const length = Math.max(1, Math.hypot(input.x, input.z));
  const rate = state.isGrounded ? CHARACTER.groundResponse : CHARACTER.airResponse;
  state.vx = approach(state.vx, (input.x / length) * CHARACTER.speed, rate, dt);
  state.vz = approach(state.vz, (input.z / length) * CHARACTER.speed, rate, dt);

  const mayJump = !state.isJumping && state.sinceGround <= CHARACTER.coyote;
  const jumped = mayJump && state.sinceJumpAsked <= CHARACTER.buffer;
  // On the ground it is not pressed down at all: the controller's snap holds it there, and a capsule
  // that is pushed into the floor stops dead on it every few steps (measured, Rapier 0.19).
  if (state.isGrounded && !jumped) {
    state.vy = 0;

    return { x: state.vx * dt, y: 0, z: state.vz * dt, jumped };
  }
  let before = state.vy;
  if (jumped) {
    before = jumpSpeed(tuning);
    state.isJumping = true;
    state.isGrounded = false;
    state.sinceGround = Number.POSITIVE_INFINITY;
    state.sinceJumpAsked = Number.POSITIVE_INFINITY;
  }
  const isCut = state.isJumping && !jumped && !input.isJumpHeld;
  const pull = before > 0 ? (isCut ? CHARACTER.releasedGravity : 1) : CHARACTER.fallGravity;
  state.vy = Math.max(before - tuning.gravity * pull * dt, -CHARACTER.maxFallSpeed);

  // The height moves by the mean of the speeds before and after, so a jump tops out at jumpHeight
  // whatever the step is.
  return { x: state.vx * dt, y: ((before + state.vy) / 2) * dt, z: state.vz * dt, jumped };
}

// What the world answered: whether it stands now, and how far it really moved. Returns the speed of
// a landing, 0 when there was none. A wall does not take the speed that runs into it: a jump that
// meets a ledge a little too low still carries over it, and a small gap does not hold a foot.
export function settleStep(
  state: CharacterState,
  wish: Move,
  moved: Move,
  isGrounded: boolean,
): number {
  const stands = isGrounded && state.vy <= 0;
  const landing = stands && !state.isGrounded ? -state.vy : 0;
  state.isGrounded = stands;
  if (stands) {
    state.isJumping = false;
    state.vy = 0;
  } else if (wish.y > 0 && moved.y < wish.y * 0.5) {
    // Its head met a ceiling.
    state.vy = 0;
  }

  return landing;
}

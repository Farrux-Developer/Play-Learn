// What the player is asking the robot to do. The keyboard, the joystick and the jump button write
// it, and the scene reads it at every physics step.

export type Control = "forward" | "back" | "left" | "right" | "jump";

export type Input = Record<Control, boolean>;

export function releasedInput(): Input {
  return { forward: false, back: false, left: false, right: false, jump: false };
}

// One shared object: nothing re-renders when a key goes down.
export const gameInput: Input = releasedInput();

// The joystick: where it is pushed on the ground plane, x to the right and z towards the camera,
// never longer than 1. Zero while it is let go.
export type Stick = { x: number; z: number };

export const gameStick: Stick = { x: 0, z: 0 };

export function releaseAll(input: Input, stick?: Stick): void {
  Object.assign(input, releasedInput());
  if (stick) Object.assign(stick, { x: 0, z: 0 });
}

// The joystick's push from the pointer's offset from its middle, in pixels, out of `radius`:
// nothing in the small dead zone around the middle, and never longer than 1.
export function stickFrom(dx: number, dy: number, radius: number): Stick {
  const length = Math.hypot(dx, dy);
  if (radius <= 0 || length < radius * 0.15) return { x: 0, z: 0 };
  const scale = Math.min(length, radius) / radius / length;

  return { x: dx * scale, z: dy * scale };
}

const controls: Readonly<Record<string, Control>> = {
  KeyW: "forward",
  ArrowUp: "forward",
  KeyS: "back",
  ArrowDown: "back",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  Space: "jump",
};

// `code` is KeyboardEvent.code, the key's place on the keyboard: WASD works in any layout.
export function controlFor(code: string): Control | undefined {
  return Object.hasOwn(controls, code) ? controls[code] : undefined;
}

// Where to walk, on the ground: x to the right, z towards the camera. Never longer than 1, so
// walking diagonally is no faster. The joystick adds to the keys.
export function heading(input: Input, stick: Stick = { x: 0, z: 0 }): { x: number; z: number } {
  const x = Number(input.right) - Number(input.left) + stick.x;
  const z = Number(input.back) - Number(input.forward) + stick.z;
  const length = Math.hypot(x, z);

  return length > 1 ? { x: x / length, z: z / length } : { x, z };
}

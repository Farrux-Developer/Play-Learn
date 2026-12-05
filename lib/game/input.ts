// What the player is asking the character to do. The keyboard and the touch buttons write it,
// and the scene reads it at every physics step.

export type Control = "forward" | "back" | "left" | "right" | "jump";

export type Input = Record<Control, boolean>;

export function releasedInput(): Input {
  return { forward: false, back: false, left: false, right: false, jump: false };
}

// One shared object: nothing re-renders when a key goes down.
export const gameInput: Input = releasedInput();

export function releaseAll(input: Input): void {
  Object.assign(input, releasedInput());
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
// walking diagonally is no faster.
export function heading(input: Input): { x: number; z: number } {
  const x = Number(input.right) - Number(input.left);
  const z = Number(input.back) - Number(input.forward);
  const length = Math.hypot(x, z);

  return length > 1 ? { x: x / length, z: z / length } : { x, z };
}

// What the learner asks of the running game, from the keyboard, the mouse or the screen. The page's
// side writes into it and the scene reads it every step, so nothing of it goes through React.

export type KeyLayout = "wasd" | "arrows";

export type PlayAction =
  | "forward"
  | "back"
  | "left"
  | "right"
  | "turnLeft"
  | "turnRight"
  | "lookUp"
  | "lookDown"
  | "jump"
  | "pause";

type Way = "forward" | "back" | "left" | "right";

const LETTERS: Readonly<Partial<Record<string, Way>>> = {
  KeyW: "forward",
  KeyS: "back",
  KeyA: "left",
  KeyD: "right",
};
const ARROWS: Readonly<Partial<Record<string, Way>>> = {
  ArrowUp: "forward",
  ArrowDown: "back",
  ArrowLeft: "left",
  ArrowRight: "right",
};
// The four keys that do not move the character turn the camera.
const LOOK: Record<Way, PlayAction> = {
  forward: "lookUp",
  back: "lookDown",
  left: "turnLeft",
  right: "turnRight",
};

// What a key does. `code` is the key's place, so W is W on a Cyrillic keyboard too.
export function actionOf(code: string, layout: KeyLayout): PlayAction | undefined {
  if (code === "Space") return "jump";
  if (code === "Escape" || code === "KeyP") return "pause";
  const [movers, lookers] = layout === "wasd" ? [LETTERS, ARROWS] : [ARROWS, LETTERS];
  const way = lookers[code];

  return movers[code] ?? (way && LOOK[way]);
}

export class PlayInput {
  private readonly held = new Set<PlayAction>();
  private stickX = 0;
  private stickY = 0;
  private lookX = 0;
  private lookY = 0;
  private zoom = 1;
  private jumpAsked = false;

  press(action: PlayAction): void {
    if (action === "jump" && !this.held.has("jump")) this.jumpAsked = true;
    this.held.add(action);
  }

  release(action: PlayAction): void {
    this.held.delete(action);
  }

  // The screen's joystick: right and forward, each -1 to 1.
  stick(x: number, y: number): void {
    this.stickX = x;
    this.stickY = y;
  }

  look(dx: number, dy: number): void {
    this.lookX += dx;
    this.lookY += dy;
  }

  zoomBy(ratio: number): void {
    this.zoom *= ratio;
  }

  // Lets go of everything: a pause, or a window that lost the keyboard, sends no key up.
  clear(): void {
    this.held.clear();
    this.stick(0, 0);
    this.takeLook();
    this.jumpAsked = false;
  }

  private axis(positive: PlayAction, negative: PlayAction): number {
    return Number(this.held.has(positive)) - Number(this.held.has(negative));
  }

  // The way to go: the keys, or the joystick when no key is held.
  move(): { x: number; y: number } {
    const x = this.axis("right", "left");
    const y = this.axis("forward", "back");

    return x === 0 && y === 0 ? { x: this.stickX, y: this.stickY } : { x, y };
  }

  // The held camera keys: right and up, each -1 to 1.
  turn(): { x: number; y: number } {
    return { x: this.axis("turnRight", "turnLeft"), y: this.axis("lookUp", "lookDown") };
  }

  isJumpHeld(): boolean {
    return this.held.has("jump");
  }

  // A press is taken once, by the first step after it, so a tap between two steps is not lost.
  takeJump(): boolean {
    const asked = this.jumpAsked;
    this.jumpAsked = false;

    return asked;
  }

  takeLook(): { dx: number; dy: number; zoom: number } {
    const taken = { dx: this.lookX, dy: this.lookY, zoom: this.zoom };
    this.lookX = 0;
    this.lookY = 0;
    this.zoom = 1;

    return taken;
  }
}

// The joystick's dead middle, so that a resting thumb moves nothing.
const DEAD = 0.14;

// How far the thumb is from where it came down, as a push of a stick `radius` pixels long.
export function stickFrom(dx: number, dy: number, radius: number): { x: number; y: number } {
  const length = Math.hypot(dx, dy);
  const push = Math.min(1, length / radius);
  if (push <= DEAD) return { x: 0, y: 0 };
  const strength = (push - DEAD) / (1 - DEAD);

  return { x: (dx / length) * strength, y: (-dy / length) * strength };
}

import { describe, expect, it } from "vitest";
import { actionOf, PlayInput, stickFrom } from "@/lib/play/input";

describe("the keys", () => {
  it("move with the chosen set, and turn the camera with the other", () => {
    expect(actionOf("KeyW", "wasd")).toBe("forward");
    expect(actionOf("ArrowLeft", "wasd")).toBe("turnLeft");
    expect(actionOf("ArrowLeft", "arrows")).toBe("left");
    expect(actionOf("KeyS", "arrows")).toBe("lookDown");
    expect(actionOf("Space", "arrows")).toBe("jump");
    expect(actionOf("Escape", "wasd")).toBe("pause");
    expect(actionOf("KeyQ", "wasd")).toBeUndefined();
  });
});

describe("the input", () => {
  it("gives a jump once for a press, however long it is held", () => {
    const input = new PlayInput();
    input.press("jump");
    input.press("jump");
    expect(input.takeJump()).toBe(true);
    expect(input.takeJump()).toBe(false);
    expect(input.isJumpHeld()).toBe(true);
    input.release("jump");
    input.press("jump");
    expect(input.takeJump()).toBe(true);
  });

  it("takes the keys before the joystick, and lets go of everything when cleared", () => {
    const input = new PlayInput();
    input.stick(0.5, -0.5);
    expect(input.move()).toEqual({ x: 0.5, y: -0.5 });
    input.press("forward");
    expect(input.move()).toEqual({ x: 0, y: 1 });
    input.look(3, 4);
    input.zoomBy(2);
    input.clear();
    expect(input.move()).toEqual({ x: 0, y: 0 });
    expect(input.takeLook()).toEqual({ dx: 0, dy: 0, zoom: 1 });
  });

  it("reads a thumb: nothing in the dead middle, never more than a full push", () => {
    expect(stickFrom(0, 0, 50)).toEqual({ x: 0, y: 0 });
    expect(stickFrom(4, 3, 50)).toEqual({ x: 0, y: 0 });
    const up = stickFrom(0, -500, 50);
    expect(up.x).toBeCloseTo(0);
    expect(up.y).toBeCloseTo(1);
  });
});

import { describe, expect, it } from "vitest";
import { controlFor, heading, releaseAll, releasedInput, stickFrom } from "@/lib/game/input";

describe("controls", () => {
  it("map WASD, the arrows and Space", () => {
    expect(
      [
        "KeyW",
        "ArrowUp",
        "KeyA",
        "ArrowLeft",
        "KeyS",
        "ArrowDown",
        "KeyD",
        "ArrowRight",
        "Space",
      ].map(controlFor),
    ).toEqual(["forward", "forward", "left", "left", "back", "back", "right", "right", "jump"]);
  });

  it("ignore every other key", () => {
    expect(controlFor("Escape")).toBeUndefined();
    expect(controlFor("toString")).toBeUndefined();
  });
});

describe("heading", () => {
  it("is forward along negative z and right along positive x", () => {
    expect(heading({ ...releasedInput(), forward: true })).toEqual({ x: 0, z: -1 });
    expect(heading({ ...releasedInput(), right: true })).toEqual({ x: 1, z: 0 });
  });

  it("cancels opposite keys and is no faster diagonally", () => {
    expect(heading({ ...releasedInput(), left: true, right: true })).toEqual({ x: 0, z: 0 });
    const diagonal = heading({ ...releasedInput(), forward: true, right: true });

    expect(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 1)).toBeLessThan(1e-9);
  });
});

describe("the joystick", () => {
  it("pushes as far as it is pulled, up to its rim, with a dead zone in the middle", () => {
    expect(stickFrom(0, -50, 50)).toEqual({ x: 0, z: -1 });
    expect(stickFrom(0, -25, 50)).toEqual({ x: 0, z: -0.5 });
    expect(stickFrom(200, 0, 50)).toEqual({ x: 1, z: 0 });
    expect(stickFrom(3, 3, 50)).toEqual({ x: 0, z: 0 });
  });

  it("adds to the keys, and is no faster with both", () => {
    expect(heading(releasedInput(), { x: 0.5, z: 0 })).toEqual({ x: 0.5, z: 0 });
    const both = heading({ ...releasedInput(), right: true }, { x: 1, z: 0 });
    expect(both).toEqual({ x: 1, z: 0 });
  });
});

describe("releaseAll", () => {
  it("lets go of every control, and of the joystick", () => {
    const input = { ...releasedInput(), forward: true, jump: true };
    const stick = { x: 0.4, z: -1 };
    releaseAll(input, stick);

    expect(input).toEqual(releasedInput());
    expect(stick).toEqual({ x: 0, z: 0 });
  });
});

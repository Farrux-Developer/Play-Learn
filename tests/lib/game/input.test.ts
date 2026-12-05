import { describe, expect, it } from "vitest";
import { controlFor, heading, releaseAll, releasedInput } from "@/lib/game/input";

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

describe("releaseAll", () => {
  it("lets go of every control", () => {
    const input = { ...releasedInput(), forward: true, jump: true };
    releaseAll(input);

    expect(input).toEqual(releasedInput());
  });
});

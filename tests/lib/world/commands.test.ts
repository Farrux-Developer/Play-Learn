import { describe, expect, it } from "vitest";
import { MAX_COMMANDS, createRecorder } from "@/lib/world/commands";

describe("the world API recorder", () => {
  it("records planks and bridges", () => {
    const { api, commands } = createRecorder();
    api.placePlank(2);
    api.placePlank(3, "teal");
    api.buildBridge(6, "orange");

    expect(commands).toEqual([
      { type: "plank", index: 2, color: null },
      { type: "plank", index: 3, color: "teal" },
      { type: "bridge", length: 6, color: "orange" },
    ]);
  });

  it("drops calls whose numbers are not finite numbers", () => {
    const { api, commands } = createRecorder();
    api.placePlank("x");
    api.placePlank(Number.NaN);
    api.buildBridge(Infinity, "red");
    api.buildBridge({}, "red");

    expect(commands).toEqual([]);
  });

  it("keeps short colour strings only, and drops a bridge without one", () => {
    const { api, commands } = createRecorder();
    api.placePlank(1, "x".repeat(41));
    api.placePlank(1, {});
    api.buildBridge(3, 7);

    expect(commands).toEqual([
      { type: "plank", index: 1, color: null },
      { type: "plank", index: 1, color: null },
    ]);
  });

  it("stops recording at the limit", () => {
    const { api, commands } = createRecorder();
    for (let index = 0; index < 1000; index++) api.placePlank(index);

    expect(MAX_COMMANDS).toBe(100);
    expect(commands).toHaveLength(100);
  });
});

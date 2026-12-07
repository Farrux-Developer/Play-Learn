import { describe, expect, it } from "vitest";
import { MAX_COMMANDS, createRecorder, sanitizeCommands } from "@/lib/world/commands";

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

  it("keeps recording past a learner's replaced Array.prototype.push", () => {
    const { api, commands } = createRecorder();
    const push = Reflect.get(Array.prototype, "push") as unknown;
    Reflect.set(Array.prototype, "push", () => 0);
    try {
      api.placePlank(2);
    } finally {
      Reflect.set(Array.prototype, "push", push);
    }

    expect(commands).toEqual([{ type: "plank", index: 2, color: null }]);
  });
});

describe("the commands that come back from a learner's code", () => {
  it("are rebuilt as commands, and anything else is dropped", () => {
    const fn = () => 1;

    expect(
      sanitizeCommands([
        null,
        fn,
        "plank",
        { type: "plank", index: "zz", color: { a: 1 } },
        { type: "plank", index: 3, color: { a: 1 }, extra: fn },
        { type: "bridge", length: Number.NaN, color: "red" },
        { type: "bridge", length: 4, color: "teal" },
        { type: "rocket", index: 1 },
      ]),
    ).toEqual([
      { type: "plank", index: 3, color: null },
      { type: "bridge", length: 4, color: "teal" },
    ]);
  });

  it("are at most the limit, and nothing at all when they are not a list", () => {
    const many = Array.from({ length: 5000 }, (_, index) => ({ type: "plank", index }));

    expect(sanitizeCommands(many)).toHaveLength(MAX_COMMANDS);
    expect(sanitizeCommands(undefined)).toEqual([]);
    expect(sanitizeCommands({ length: 3 })).toEqual([]);
  });
});

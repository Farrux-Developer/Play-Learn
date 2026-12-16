import { describe, expect, it } from "vitest";
import { UNIT, cityOf } from "@/lib/games/city/model";
import { partsOf } from "@/lib/games/city/parts";
import type { CityNode, CitySnapshot } from "@/lib/games/city/snapshot";
import { labelsOf } from "@/lib/games/city/view";

function node(overrides: Partial<CityNode> = {}): CityNode {
  return {
    tag: "div",
    id: "",
    classes: [],
    parent: -1,
    nth: 1,
    x: 0,
    y: 0,
    width: 40,
    height: 40,
    background: null,
    color: [0, 0, 0, 255],
    radius: 0,
    rotate: 0,
    transition: 0,
    ...overrides,
  };
}

const snapshot = (nodes: CityNode[]): CitySnapshot => ({
  width: 480,
  height: 320,
  nodes,
  selected: {},
});

describe("the city of a plot", () => {
  it("measures the plot in units and centres it", () => {
    const city = cityOf(snapshot([node({ classes: ["house"], x: 0, y: 0 })]));

    expect(city.width).toBe(480 / UNIT);
    expect(city.depth).toBe(320 / UNIT);
    expect(city.buildings[0]).toMatchObject({ x: -12 + 1, z: -8 + 1, width: 2, depth: 2 });
  });

  it("makes land of what holds elements, a road of a nav, and buildings of the rest", () => {
    const city = cityOf(
      snapshot([
        node({ tag: "main", width: 480, height: 200 }),
        node({ classes: ["house"], parent: 0 }),
        node({ tag: "nav", nth: 2, width: 480, height: 30 }),
        node({ tag: "a", parent: 2 }),
        node({ tag: "h1", nth: 3 }),
        node({ tag: "p", nth: 4 }),
      ]),
    );

    expect(city.buildings.map((building) => building.kind)).toEqual([
      "plot",
      "house",
      "road",
      "lamp",
      "monument",
      "house",
    ]);
  });

  it("lets a class of the kit win over the tag and over holding elements", () => {
    const city = cityOf(
      snapshot([node({ classes: ["tower"] }), node({ classes: ["lift", "up"], parent: 0 })]),
    );

    expect(city.buildings.map((building) => building.kind)).toEqual(["tower", "lift"]);
    expect(city.buildings[1].isOn).toBe(true);
    expect(city.buildings[1].base).toBeGreaterThan(0);
  });

  it("stands buildings on the land they are in", () => {
    const city = cityOf(
      snapshot([
        node({ tag: "main", width: 480, height: 200 }),
        node({ tag: "section", parent: 0, width: 200, height: 100 }),
        node({ classes: ["house"], parent: 1 }),
      ]),
    );
    const [main, section, house] = city.buildings;

    expect(section.base).toBeCloseTo(main.base + main.height);
    expect(house.base).toBeCloseTo(section.base + section.height);
  });

  it("paints from the background, lights from the colour, rounds from the radius", () => {
    const [plain, painted] = cityOf(
      snapshot([
        node({ classes: ["house"] }),
        node({
          classes: ["house"],
          nth: 2,
          background: [255, 99, 71, 255],
          color: [255, 215, 0, 255],
          radius: 10,
          rotate: 90,
          transition: 0.5,
        }),
      ]),
    ).buildings;

    expect(plain).toMatchObject({ wall: null, glow: null, round: 0, turn: -0, ease: 0 });
    expect(painted).toMatchObject({ wall: "#ff6347", glow: "#ffd700", round: 0.5, ease: 0.5 });
    expect(painted.turn).toBeCloseTo(-Math.PI / 2);
  });

  it("turns a light green, a lamp and a fountain on", () => {
    const states = cityOf(
      snapshot([
        node({ classes: ["light", "green"] }),
        node({ classes: ["light", "red"], nth: 2 }),
        node({ classes: ["lamp", "on"], nth: 3 }),
        node({ classes: ["fountain"], nth: 4 }),
      ]),
    ).buildings.map((building) => building.isOn);

    expect(states).toEqual([true, false, true, false]);
  });

  it("drops what stands off the plot, and builds nothing of what has no land", () => {
    const city = cityOf(
      snapshot([
        node({ classes: ["house"], x: 450 }),
        node({ classes: ["house"], nth: 2, x: 500 }),
        node({ classes: ["house"], nth: 3, width: 0 }),
      ]),
    );

    expect(city.buildings.map((building) => building.falls)).toEqual([false, true]);
  });

  it("keys a building by its place in the page", () => {
    const keys = cityOf(
      snapshot([node({ tag: "main" }), node({ classes: ["house"], parent: 0, nth: 1 })]),
    ).buildings.map((building) => building.key);

    expect(keys).toEqual(["/1main", "/1main/1div"]);
  });
});

describe("the pieces of a building", () => {
  const house = cityOf(
    snapshot([node({ classes: ["house"], radius: 10, color: [255, 215, 0, 255] })]),
  ).buildings[0];

  it("draws a house as walls, a dome for a rounded roof and two bands of lit windows", () => {
    const shapes = partsOf(house).map((part) => part.shape);

    expect(shapes.slice(0, 3)).toEqual(["box", "box", "dome"]);
    expect(shapes.filter((shape) => shape === "glowBox").length).toBeGreaterThan(4);
    // Without a light the same windows are dark.
    expect(partsOf({ ...house, glow: null }).map((part) => part.shape)).not.toContain("glowBox");
  });

  it("makes a very round building a cylinder", () => {
    const round = { ...house, round: 1, glow: null };

    expect(partsOf(round).map((part) => part.shape)).not.toContain("box");
  });

  it("grows a building out of the ground as it rises", () => {
    expect(partsOf(house, 0.5)[0].sy).toBeCloseTo(house.height / 2);
    expect(partsOf(house, 0)[0].sy).toBe(0);
  });

  it("lights a lamp only when it is on, and belongs every piece to its building", () => {
    const [lamp, lit] = cityOf(
      snapshot([node({ classes: ["lamp"] }), node({ classes: ["lamp", "on"], nth: 2 })]),
    ).buildings;

    expect(partsOf(lamp).at(-1)?.colour).not.toBe(partsOf(lit).at(-1)?.colour);
    expect(new Set(partsOf(lit).map((part) => part.owner))).toEqual(new Set([lit.key]));
  });

  it("lets a fountain that is on throw water up", () => {
    const [off, on] = cityOf(
      snapshot([node({ classes: ["fountain"] }), node({ classes: ["fountain", "on"], nth: 2 })]),
    ).buildings;

    expect(partsOf(off).map((part) => part.shape)).not.toContain("glowCylinder");
    expect(partsOf(on).map((part) => part.shape)).toContain("glowCylinder");
  });
});

describe("the names in the city", () => {
  it("stand once for each class or tag, and not over what has fallen", () => {
    const city = cityOf(
      snapshot([
        node({ tag: "header", width: 480, height: 40 }),
        node({ tag: "div", nth: 2, classes: ["house"], y: 60 }),
        node({ tag: "div", nth: 3, classes: ["house"], y: 120 }),
        node({ tag: "footer", nth: 4, y: 900 }),
      ]),
    );
    const labels = labelsOf(city);
    expect(labels.map(({ name }) => name)).toEqual(["header", ".house"]);
    for (const { left, top } of labels) {
      expect(left).toBeGreaterThan(0);
      expect(left).toBeLessThan(100);
      expect(top).toBeGreaterThan(0);
      expect(top).toBeLessThan(100);
    }
  });
});

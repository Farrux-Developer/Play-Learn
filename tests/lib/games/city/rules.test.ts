import { describe, expect, it } from "vitest";
import { type Rule, judge, selectorsOf, viewKey, viewOf, viewsOf } from "@/lib/games/city/rules";
import type { CityNode, CitySnapshot } from "@/lib/games/city/snapshot";

function node(overrides: Partial<CityNode> = {}): CityNode {
  return {
    tag: "div",
    id: "",
    classes: ["house"],
    parent: -1,
    nth: 1,
    x: 0,
    y: 0,
    width: 56,
    height: 56,
    background: null,
    color: [0, 0, 0, 255],
    radius: 0,
    rotate: 0,
    transition: 0,
    ...overrides,
  };
}

// A snapshot where `selector` matches the given nodes.
function plot(
  nodes: CityNode[],
  selected: Record<string, number[]>,
  size = { width: 480, height: 320 },
): CitySnapshot {
  return { ...size, nodes, selected };
}

const one = (rule: Rule, snapshot: CitySnapshot) =>
  judge([rule], new Map([[viewKey(rule.view), snapshot]]))[0];

describe("views", () => {
  it("names the plain plot, a width and an attack", () => {
    expect(viewKey()).toBe("480:0");
    expect(viewKey({ width: 300 })).toBe("300:0");
    expect(viewOf("300:2")).toEqual({ width: 300, attack: 2 });
  });

  it("lists every view the rules need, the plain plot first", () => {
    const rules: Rule[] = [
      { kind: "row", selector: ".house", view: { width: 300 } },
      { kind: "row", selector: ".house" },
      { kind: "apart", selector: ".house", view: { attack: 1 } },
    ];

    expect(viewsOf(rules)).toEqual(["480:0", "300:0", "480:1"]);
  });

  it("lists every selector the rules name once", () => {
    expect(
      selectorsOf([
        { kind: "order", selectors: ["> header", "> main"] },
        { kind: "has", selector: "> main", holds: ".house" },
        { kind: "holds", selector: ".house", container: ".street" },
        { kind: "count", selector: "> main", min: 1 },
      ]),
    ).toEqual(["> header", "> main", ".house", ".street"]);
  });

  it("does not hold a rule whose view was not measured", () => {
    expect(judge([{ kind: "count", selector: "a", min: 0 }], new Map())).toEqual([false]);
  });
});

describe("structure", () => {
  const header = node({ tag: "header", classes: [] });
  const main = node({ tag: "main", classes: [], nth: 2 });
  const section = node({ tag: "section", classes: [], parent: 1 });
  const house = node({ parent: 2 });
  const snapshot = plot([header, main, section, house], {
    "> header": [0],
    "> main": [1],
    "> main > section": [2],
    ".house": [3],
    "> footer": [],
  });

  it("counts", () => {
    expect(one({ kind: "count", selector: "> main", min: 1, max: 1 }, snapshot)).toBe(true);
    expect(one({ kind: "count", selector: "> footer", min: 1 }, snapshot)).toBe(false);
    expect(one({ kind: "count", selector: "> footer", min: 0, max: 0 }, snapshot)).toBe(true);
  });

  it("knows the order of the first matches", () => {
    expect(one({ kind: "order", selectors: ["> header", "> main"] }, snapshot)).toBe(true);
    expect(one({ kind: "order", selectors: ["> main", "> header"] }, snapshot)).toBe(false);
    expect(one({ kind: "order", selectors: ["> header", "> footer"] }, snapshot)).toBe(false);
  });

  it("finds what an element holds, however deep", () => {
    expect(one({ kind: "has", selector: "> main", holds: ".house" }, snapshot)).toBe(true);
    expect(one({ kind: "has", selector: "> header", holds: ".house" }, snapshot)).toBe(false);
  });
});

describe("looks", () => {
  const tomato = node({ background: [255, 99, 71, 255], radius: 12, color: [255, 215, 0, 255] });
  const grey = node({ nth: 2, background: [112, 128, 144, 255] });
  const bare = node({ nth: 3 });
  const snapshot = plot([tomato, grey, bare], {
    ".red": [0],
    ".grey": [1],
    ".bare": [2],
    ".house": [0, 1, 2],
    ".none": [],
  });

  it("knows a background that shows, and a colour give or take a few steps", () => {
    const style = (selector: string, is: Extract<Rule, { kind: "style" }>["is"]) =>
      one({ kind: "style", selector, property: "background", is }, snapshot);

    expect(style(".red", "set")).toBe(true);
    expect(style(".bare", "set")).toBe(false);
    expect(style(".house", "set")).toBe(false);
    expect(style(".red", { colour: [250, 100, 70] })).toBe(true);
    expect(style(".grey", { colour: [255, 99, 71] })).toBe(false);
  });

  it("needs at least one element to judge a look", () => {
    expect(
      one({ kind: "style", selector: ".none", property: "background", is: "set" }, snapshot),
    ).toBe(false);
  });

  it("counts a text colour as set when it is not the default", () => {
    const color = (selector: string) =>
      one({ kind: "style", selector, property: "color", is: "set" }, snapshot);

    expect(color(".red")).toBe(true);
    expect(color(".bare")).toBe(false);
  });

  it("measures the radius, the turn either way and the transition", () => {
    const turned = plot([node({ rotate: -15, transition: 0.5, radius: 12 })], { ".x": [0] });
    const range = (property: "radius" | "rotate" | "transition", min: number) =>
      one({ kind: "style", selector: ".x", property, is: { min } }, turned);

    expect(range("radius", 8)).toBe(true);
    expect(range("rotate", 5)).toBe(true);
    expect(range("rotate", 20)).toBe(false);
    expect(range("transition", 0.1)).toBe(true);
  });

  it("tells two backgrounds apart, and needs both to show", () => {
    expect(one({ kind: "distinct", selectors: [".red", ".grey"] }, snapshot)).toBe(true);
    expect(one({ kind: "distinct", selectors: [".red", ".red"] }, snapshot)).toBe(false);
    expect(one({ kind: "distinct", selectors: [".red", ".bare"] }, snapshot)).toBe(false);
  });
});

describe("layout", () => {
  const at = (x: number, y: number, nth: number) => node({ x, y, nth, parent: 0 });
  const street = node({ classes: ["street"], width: 480, height: 80 });
  const row = plot([street, at(6, 6, 1), at(74, 6, 2), at(142, 6, 3)], {
    ".house": [1, 2, 3],
    ".street": [0],
  });
  const column = plot([street, at(6, 6, 1), at(6, 70, 2)], { ".house": [1, 2], ".street": [0] });

  it("knows a row from a column", () => {
    expect(one({ kind: "row", selector: ".house" }, row)).toBe(true);
    expect(one({ kind: "column", selector: ".house" }, row)).toBe(false);
    expect(one({ kind: "column", selector: ".house" }, column)).toBe(true);
    expect(one({ kind: "row", selector: ".house" }, column)).toBe(false);
  });

  it("needs two to make a row", () => {
    expect(one({ kind: "row", selector: ".house" }, plot([at(0, 0, 1)], { ".house": [0] }))).toBe(
      false,
    );
  });

  it("measures the gaps between neighbours", () => {
    expect(one({ kind: "gap", selector: ".house", min: 12 }, row)).toBe(true);
    expect(one({ kind: "gap", selector: ".house", min: 14 }, row)).toBe(false);
    expect(one({ kind: "gap", selector: ".house", min: 8 }, column)).toBe(true);
  });

  it("counts the columns and rows of a grid", () => {
    const grid = plot(
      [0, 1, 2, 3, 4, 5].map((index) =>
        node({ x: (index % 3) * 68, y: Math.floor(index / 3) * 68, nth: index + 1 }),
      ),
      { ".house": [0, 1, 2, 3, 4, 5] },
    );

    expect(one({ kind: "grid", selector: ".house", columns: 3, rows: 2 }, grid)).toBe(true);
    expect(one({ kind: "grid", selector: ".house", columns: 2, rows: 3 }, grid)).toBe(false);
  });

  it("keeps houses on the plot and inside their street", () => {
    const off = plot([street, at(460, 6, 1)], { ".house": [1], ".street": [0] });

    expect(one({ kind: "inside", selector: ".house" }, row)).toBe(true);
    expect(one({ kind: "inside", selector: ".house", container: ".street" }, row)).toBe(true);
    expect(one({ kind: "inside", selector: ".house" }, off)).toBe(false);
    expect(one({ kind: "inside", selector: ".house", container: ".nowhere" }, row)).toBe(false);
  });

  it("knows when houses overlap", () => {
    const crowded = plot([at(0, 0, 1), at(30, 10, 2)], { ".house": [0, 1] });

    expect(one({ kind: "apart", selector: ".house" }, row)).toBe(true);
    expect(one({ kind: "apart", selector: ".house" }, crowded)).toBe(false);
  });

  it("holds a street only when its houses are inside it and apart", () => {
    const holds: Rule = { kind: "holds", selector: ".house", container: ".street" };
    const spilt = plot([street, at(6, 6, 1), at(6, 90, 2)], { ".house": [1, 2], ".street": [0] });

    expect(one(holds, row)).toBe(true);
    expect(one(holds, spilt)).toBe(false);
  });
});

// The checks of Coder City's HTML and CSS missions: rules about the measured plot, never about the
// text of the code, so any solution that builds the right city passes. Pure, so Node tests it.
//
// A selector is read from #city: "> header" is a header straight under it, ".house" any house.

import { PLOT_WIDTH } from "@/lib/games/city/plot";
import {
  type CityNode,
  type CitySnapshot,
  DEFAULT_COLOUR,
  type Rgba,
} from "@/lib/games/city/snapshot";

// How the plot is measured for a rule: its width, and how many of the Chaos Troll's attacks hit.
export type View = { width?: number; attack?: number };

type Colour = readonly [number, number, number];

export type Rule = { view?: View } & (
  | { kind: "count"; selector: string; min: number; max?: number }
  // The first element each selector matches comes in this order in the page.
  | { kind: "order"; selectors: readonly string[] }
  // Every element `selector` matches holds at least one that `holds` matches.
  | { kind: "has"; selector: string; holds: string }
  | {
      kind: "style";
      selector: string;
      property: "background" | "color" | "radius" | "rotate" | "transition";
      // "set": a background shows, or a text colour other than the default; a range of pixels,
      // degrees (either way round) or seconds; or a colour, give or take a few steps.
      is: "set" | { min?: number; max?: number } | { colour: Colour };
    }
  // The backgrounds of what the two selectors match differ.
  | { kind: "distinct"; selectors: readonly [string, string] }
  // Side by side, left to right in the page's order.
  | { kind: "row"; selector: string }
  // One under another, top to bottom in the page's order.
  | { kind: "column"; selector: string }
  | { kind: "grid"; selector: string; columns: number; rows: number }
  // Neighbours side by side or one under another are at least `min` pixels apart.
  | { kind: "gap"; selector: string; min: number }
  // Every match stands on the plot and, when given, inside the first match of `container`.
  | { kind: "inside"; selector: string; container?: string }
  // No two matches overlap.
  | { kind: "apart"; selector: string }
  // The street holds: every match is inside the plot and the container, and apart.
  | { kind: "holds"; selector: string; container: string }
);

// Pixels of slack: a browser rounds boxes to fractions of a pixel.
const SLACK = 1.5;
// Steps of colour that still count as the same colour.
const COLOUR_STEPS = 8;

export function viewKey({ width = PLOT_WIDTH, attack = 0 }: View = {}): string {
  return `${String(width)}:${String(attack)}`;
}

export function viewOf(key: string): Required<View> {
  const [width = PLOT_WIDTH, attack = 0] = key.split(":").map(Number);

  return { width, attack };
}

// Every view the rules need, the plain plot first.
export function viewsOf(rules: readonly Rule[]): string[] {
  return [...new Set([viewKey(), ...rules.map((rule) => viewKey(rule.view))])];
}

// Every selector the rules name: the snapshot records what each one matches.
export function selectorsOf(rules: readonly Rule[]): string[] {
  const names = rules.flatMap((rule) => {
    switch (rule.kind) {
      case "order":
      case "distinct":
        return [...rule.selectors];
      case "has":
        return [rule.selector, rule.holds];
      case "inside":
        return rule.container === undefined ? [rule.selector] : [rule.selector, rule.container];
      case "holds":
        return [rule.selector, rule.container];
      default:
        return [rule.selector];
    }
  });

  return [...new Set(names)];
}

type Box = { left: number; top: number; right: number; bottom: number };

const boxOf = (node: CityNode): Box => ({
  left: node.x,
  top: node.y,
  right: node.x + node.width,
  bottom: node.y + node.height,
});

const overlapX = (a: Box, b: Box) => Math.min(a.right, b.right) - Math.max(a.left, b.left);
const overlapY = (a: Box, b: Box) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);

function isWithin(inner: Box, outer: Box): boolean {
  return (
    inner.left >= outer.left - SLACK &&
    inner.top >= outer.top - SLACK &&
    inner.right <= outer.right + SLACK &&
    inner.bottom <= outer.bottom + SLACK
  );
}

const sameColour = (a: Rgba | null, b: Colour | Rgba) =>
  a !== null && [0, 1, 2].every((channel) => Math.abs(a[channel] - b[channel]) <= COLOUR_STEPS);

function inRange(value: number, { min, max }: { min?: number; max?: number }): boolean {
  return (min === undefined || value >= min) && (max === undefined || value <= max);
}

// How many distinct positions the values fall on, `slack` apart.
function clusters(values: readonly number[], slack: number): number {
  const sorted = [...values].sort((a, b) => a - b);

  return sorted.filter((value, index) => index === 0 || value - sorted[index - 1] > slack).length;
}

function isAncestor(snapshot: CitySnapshot, ancestor: number, node: number): boolean {
  let parent = snapshot.nodes[node]?.parent ?? -1;
  while (parent !== -1) {
    if (parent === ancestor) return true;
    parent = snapshot.nodes[parent]?.parent ?? -1;
  }

  return false;
}

function meetsStyle(node: CityNode, rule: Extract<Rule, { kind: "style" }>): boolean {
  const { property, is } = rule;
  if (property === "background" || property === "color") {
    const colour = property === "background" ? node.background : node.color;
    if (is === "set") {
      return property === "background" ? colour !== null : !sameColour(colour, DEFAULT_COLOUR);
    }

    return "colour" in is && sameColour(colour, is.colour);
  }
  if (is === "set" || "colour" in is) return false;
  const value = property === "rotate" ? Math.abs(node.rotate) : node[property];

  return inRange(value, is);
}

function judgeRule(rule: Rule, snapshot: CitySnapshot): boolean {
  const pick = (selector: string) =>
    (snapshot.selected[selector] ?? []).flatMap((index) => {
      const node = snapshot.nodes.at(index);
      return node ? [{ index, node }] : [];
    });

  switch (rule.kind) {
    case "count": {
      const count = pick(rule.selector).length;
      return inRange(count, { min: rule.min, max: rule.max });
    }
    case "order": {
      const firsts = rule.selectors.map((selector) => pick(selector).at(0)?.index);
      return firsts.every(
        (index, at) =>
          index !== undefined && (at === 0 || index > (firsts[at - 1] ?? Number.POSITIVE_INFINITY)),
      );
    }
    case "has": {
      const holders = pick(rule.selector);
      const held = pick(rule.holds);
      return (
        holders.length > 0 &&
        holders.every(({ index }) => held.some((item) => isAncestor(snapshot, index, item.index)))
      );
    }
    case "style": {
      const matched = pick(rule.selector);
      return matched.length > 0 && matched.every(({ node }) => meetsStyle(node, rule));
    }
    case "distinct": {
      const [first, second] = rule.selectors.map((selector) => pick(selector));
      return (
        first.length > 0 &&
        second.length > 0 &&
        first.every(({ node }) =>
          second.every(
            (other) =>
              node.background !== null &&
              other.node.background !== null &&
              !sameColour(node.background, other.node.background),
          ),
        )
      );
    }
    case "row":
    case "column": {
      const boxes = pick(rule.selector).map(({ node }) => boxOf(node));
      return (
        boxes.length > 1 &&
        boxes.every((box, at) => {
          if (at === 0) return true;
          const before = boxes[at - 1];
          return rule.kind === "row"
            ? overlapY(box, before) > SLACK && box.left >= before.right - SLACK
            : overlapX(box, before) > SLACK && box.top >= before.bottom - SLACK;
        })
      );
    }
    case "grid": {
      const nodes = pick(rule.selector).map(({ node }) => node);
      return (
        nodes.length === rule.columns * rule.rows &&
        clusters(
          nodes.map((node) => node.x),
          3,
        ) === rule.columns &&
        clusters(
          nodes.map((node) => node.y),
          3,
        ) === rule.rows &&
        judgeRule({ kind: "apart", selector: rule.selector }, snapshot)
      );
    }
    case "gap": {
      const boxes = pick(rule.selector).map(({ node }) => boxOf(node));
      return (
        boxes.length > 1 &&
        boxes.every((box, at) =>
          boxes.every((other, later) => {
            if (later <= at) return true;
            if (overlapY(box, other) > SLACK) return -overlapX(box, other) >= rule.min - SLACK;
            if (overlapX(box, other) > SLACK) return -overlapY(box, other) >= rule.min - SLACK;
            return true;
          }),
        )
      );
    }
    case "inside": {
      const plot: Box = { left: 0, top: 0, right: snapshot.width, bottom: snapshot.height };
      const container = rule.container === undefined ? undefined : pick(rule.container).at(0);
      if (rule.container !== undefined && !container) return false;
      const matched = pick(rule.selector);
      return (
        matched.length > 0 &&
        matched.every(
          ({ node }) =>
            isWithin(boxOf(node), plot) &&
            (!container || isWithin(boxOf(node), boxOf(container.node))),
        )
      );
    }
    case "apart": {
      const boxes = pick(rule.selector).map(({ node }) => boxOf(node));
      return boxes.every((box, at) =>
        boxes.every(
          (other, later) =>
            later <= at || overlapX(box, other) <= SLACK || overlapY(box, other) <= SLACK,
        ),
      );
    }
    case "holds":
      return (
        judgeRule(
          { kind: "inside", selector: rule.selector, container: rule.container },
          snapshot,
        ) && judgeRule({ kind: "apart", selector: rule.selector }, snapshot)
      );
  }
}

// Whether each rule holds, given the plot measured in each view the rules need. A rule whose view
// was not measured does not hold.
export function judge(
  rules: readonly Rule[],
  snapshots: ReadonlyMap<string, CitySnapshot>,
): boolean[] {
  return rules.map((rule) => {
    const snapshot = snapshots.get(viewKey(rule.view));
    return snapshot !== undefined && judgeRule(rule, snapshot);
  });
}

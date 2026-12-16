// The city that a measured plot becomes: what the 3D scene and the still picture both draw. Pure
// data, without Three.js, so Node tests it and the server could draw it.
//
// Seen from above, an element's box is its land: UNIT CSS pixels are one unit of the scene, x to
// the right and z toward the viewer. An element with elements inside is a plot of land (a `nav` is
// a road); any other is a building, whose kind comes from its class or its tag.

import type { CityNode, CitySnapshot, Rgba } from "@/lib/games/city/snapshot";
import { DEFAULT_COLOUR } from "@/lib/games/city/snapshot";

export const UNIT = 20;

type Kind =
  | "plot"
  | "road"
  | "house"
  | "tower"
  | "monument"
  | "tree"
  | "lamp"
  | "light"
  | "fountain"
  | "lift";

export type Building = {
  // Stays the same while the page's structure does, so the scene can move a building smoothly.
  key: string;
  // The element it was built from: its index in the snapshot's nodes.
  node: number;
  // What a rule of the learner's CSS calls it: its class, or its tag.
  name: string;
  kind: Kind;
  // The centre of its land, in units from the centre of the plot.
  x: number;
  z: number;
  width: number;
  depth: number;
  // Where it stands, and how tall it is.
  base: number;
  height: number;
  // Its walls as "#rrggbb"; null when it has no background: grey, unstyled concrete.
  wall: string | null;
  // The light in its windows; null when they are dark.
  glow: string | null;
  // How round it is: 0 a box, 1 a cylinder, and between, a box under a dome.
  round: number;
  // Its turn about the vertical, in radians.
  turn: number;
  // How long it takes to move to a new place or look, in seconds: its CSS transition.
  ease: number;
  // A lamp or fountain that is on, a traffic light at green, a lift at the top.
  isOn: boolean;
  // It stands off the plot, and falls.
  falls: boolean;
};

export type CityModel = {
  // The plot, in units.
  width: number;
  depth: number;
  buildings: readonly Building[];
};

const kitKinds: readonly Kind[] = ["house", "tower", "tree", "lamp", "light", "fountain", "lift"];

const PLOT_HEIGHT = 0.14;
const ROAD_HEIGHT = 0.05;

const heights: Readonly<Record<Kind, number>> = {
  plot: PLOT_HEIGHT,
  road: ROAD_HEIGHT,
  house: 1.3,
  tower: 3,
  monument: 2.6,
  tree: 1.2,
  lamp: 1.1,
  light: 1.4,
  fountain: 0.5,
  lift: 0.5,
};

// Buildings that are not of the kit take their height from their tag.
const tagHeights: Readonly<Record<string, number>> = {
  // The parts of a page stand one before another: steps down toward the viewer, so that none hides
  // the one behind it.
  header: 2.4,
  main: 1.5,
  footer: 0.7,
  h2: 1.9,
  h3: 1.6,
  p: 1,
  li: 0.9,
  img: 0.8,
  button: 0.7,
  span: 0.6,
  strong: 0.6,
  em: 0.6,
};

const hex = (colour: Rgba) =>
  `#${[0, 1, 2].map((channel) => colour[channel].toString(16).padStart(2, "0")).join("")}`;

function kindOf(node: CityNode, hasChildren: boolean): Kind {
  const kit = kitKinds.find((kind) => node.classes.includes(kind));
  if (kit) return kit;
  if (node.tag === "nav") return "road";
  if (hasChildren) return "plot";
  if (node.tag === "a") return "lamp";
  if (node.tag === "h1") return "monument";

  return "house";
}

function isOn(node: CityNode, kind: Kind): boolean {
  const has = (name: string) => node.classes.includes(name);
  switch (kind) {
    case "light":
      return has("green");
    case "lift":
      return has("up");
    default:
      return has("on");
  }
}

export function cityOf(snapshot: CitySnapshot): CityModel {
  const { nodes } = snapshot;
  const width = snapshot.width / UNIT;
  const depth = snapshot.height / UNIT;
  const parents = new Set(nodes.map((node) => node.parent));
  const keys: string[] = [];
  const kinds: Kind[] = [];
  // The height of the ground under each node's children.
  const grounds: number[] = [];
  const buildings: Building[] = [];

  nodes.forEach((node, index) => {
    const parentKey = node.parent === -1 ? "" : (keys[node.parent] ?? "");
    const key = `${parentKey}/${String(node.nth)}${node.tag}`;
    keys.push(key);
    const kind = kindOf(node, parents.has(index));
    kinds.push(kind);
    const ground = node.parent === -1 ? 0 : (grounds[node.parent] ?? 0);
    const isLand = kind === "plot" || kind === "road";
    grounds.push(isLand ? ground + heights[kind] : ground);
    if (node.width < 1 || node.height < 1) return;

    const parentKind = node.parent === -1 ? undefined : kinds[node.parent];
    const centreX = node.x + node.width / 2;
    const centreY = node.y + node.height / 2;
    const smaller = Math.min(node.width, node.height);
    const on = isOn(node, kind);
    // A lift rides up the side of the building it belongs to.
    const lifted =
      kind === "lift" && on && parentKind !== undefined && !["plot", "road"].includes(parentKind)
        ? heights[parentKind] * 0.75
        : 0;
    const height = isLand
      ? heights[kind]
      : kind === "house"
        ? (tagHeights[node.tag] ?? heights.house)
        : heights[kind];
    // A lift rides on the front of its building, where it can be seen.
    const parent = node.parent === -1 ? undefined : nodes[node.parent];
    const front =
      kind === "lift" && parent && parentKind !== "plot" && parentKind !== "road"
        ? parent.y + parent.height + node.height / 2
        : centreY;

    buildings.push({
      key,
      node: index,
      name: node.classes.length > 0 ? `.${node.classes[0]}` : node.tag,
      kind,
      x: centreX / UNIT - width / 2,
      z: front / UNIT - depth / 2,
      width: node.width / UNIT,
      depth: node.height / UNIT,
      base: ground + lifted,
      height,
      wall: node.background ? hex(node.background) : null,
      glow:
        node.color.every((value, channel) => value === DEFAULT_COLOUR[channel]) || isLand
          ? null
          : hex(node.color),
      round: smaller > 0 ? Math.min(1, (node.radius / smaller) * 2) : 0,
      turn: (-node.rotate * Math.PI) / 180,
      ease: node.transition,
      isOn: on,
      falls: centreX < 0 || centreX > snapshot.width || centreY < 0 || centreY > snapshot.height,
    });
  });

  return { width, depth, buildings };
}

// What grows on the hall's shared island with the games, as plain data. Each game has an islet of
// its own beyond its quarter: the first mission puts it there, its planks, trees, houses and lamps
// come one after another with the missions, and the last one lights every window. Nothing here is a
// score: it only shows what was done.
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { ball, box, cylinder, prism, torus } from "@/lib/landmarks/primitives";
import { hexToRgb, mix, type RGB, shade } from "@/lib/landmarks/colour";
import { type Mesh, mergeMeshes, transformMesh } from "@/lib/landmarks/mesh";
import type { Transform, Vec3 } from "@/lib/landmarks/vec";

// How much of each game is done, 0 to 1.
export type HallShares = Record<IslandSlug, number>;

// Where the islets stand, from the middle of the island, and how wide they are.
export const ISLET = { away: 4.95, radius: 1.12, drop: -0.16 } as const;
// The bridge: where its first and last plank lie, and how many there are.
const BRIDGE = { from: 3.32, to: 3.98, planks: 6 } as const;

// Each game's corner of the island, as the quarters are laid out (lib/play/hall.ts).
const CORNERS: Record<IslandSlug, readonly [number, number]> = {
  web: [-1, -1],
  ai: [1, -1],
  backend: [-1, 1],
  "game-dev": [1, 1],
};

type TownThing = "tree" | "fir" | "house" | "post" | "lamp" | "plank";

type Spot = {
  thing: TownThing;
  // Along the corner's direction and across it, from the islet's middle.
  along: number;
  across: number;
  // From which share of the game it is there.
  from: number;
  scale: number;
};

const SPOTS: readonly Spot[] = [
  { thing: "tree", along: 0.55, across: -0.45, from: 0.01, scale: 0.75 },
  { thing: "fir", along: 0.1, across: -0.72, from: 0.15, scale: 0.62 },
  { thing: "house", along: 0.25, across: 0.42, from: 0.3, scale: 0.85 },
  { thing: "post", along: -0.55, across: 0.45, from: 0.4, scale: 0.55 },
  { thing: "fir", along: 0.8, across: 0.1, from: 0.5, scale: 0.7 },
  { thing: "tree", along: -0.3, across: -0.6, from: 0.6, scale: 0.55 },
  { thing: "house", along: 0.5, across: -0.05, from: 0.7, scale: 0.62 },
  { thing: "post", along: -0.55, across: -0.35, from: 0.8, scale: 0.55 },
  { thing: "tree", along: 0.3, across: 0.85, from: 0.9, scale: 0.5 },
];

export type TownItem = {
  island: IslandSlug;
  at: readonly [number, number, number];
  scale: number;
  turn: number;
};
export type Town = {
  islets: readonly { island: IslandSlug; at: readonly [number, number, number] }[];
  things: Readonly<Record<TownThing, readonly TownItem[]>>;
};

// The height of a lamp on its post, in the post's own units.
const LAMP_UP = 1.86;

export function townOf(shares: HallShares): Town {
  const things: Record<TownThing, TownItem[]> = {
    tree: [],
    fir: [],
    house: [],
    post: [],
    lamp: [],
    plank: [],
  };
  const begun = islandOrder.filter((island) => shares[island] > 0);
  for (const island of begun) {
    const share = shares[island];
    const [cornerX, cornerZ] = CORNERS[island];
    const dir = [cornerX * Math.SQRT1_2, cornerZ * Math.SQRT1_2] as const;
    const heading = Math.atan2(-dir[1], dir[0]);
    const place = (along: number, across: number, y: number) =>
      [dir[0] * along - dir[1] * across, y, dir[1] * along + dir[0] * across] as const;

    const planks = Math.max(1, Math.round(share * BRIDGE.planks));
    for (let index = 0; index < planks; index += 1) {
      const t = index / (BRIDGE.planks - 1);
      things.plank.push({
        island,
        at: place(
          BRIDGE.from + (BRIDGE.to - BRIDGE.from) * t,
          0,
          0.03 + ISLET.drop * t - Math.sin(t * Math.PI) * 0.05,
        ),
        scale: 1,
        turn: heading,
      });
    }
    for (const { thing, along, across, from, scale } of SPOTS) {
      if (share < from) continue;
      const at = place(ISLET.away + along, across, ISLET.drop + 0.02);
      things[thing].push({ island, at, scale, turn: heading + across * 2 });
      if (thing === "post") {
        things.lamp.push({ island, at: [at[0], at[1] + LAMP_UP * scale, at[2]], scale, turn: 0 });
      }
    }
  }

  return {
    islets: begun.map((island) => {
      const [x, z] = CORNERS[island];

      return {
        island,
        at: [x * Math.SQRT1_2 * ISLET.away, ISLET.drop, z * Math.SQRT1_2 * ISLET.away],
      };
    }),
    things,
  };
}

const WALL = hexToRgb("#f4e6cd");
const WOOD = hexToRgb("#a9764a");
const PANE = hexToRgb("#f6c873");
const put = (mesh: Mesh, position: Transform["position"], rest: Omit<Transform, "position"> = {}) =>
  transformMesh(mesh, { position, ...rest });

// A box that stands on `at`.
const block = (size: readonly [number, number, number], paint: RGB, [x, y, z]: Vec3) =>
  put(box([...size], paint), [x, y + size[1] / 2, z]);

// A little house of clay, 0.7 wide, under a roof of its game's colour.
export const cottage = (roof: RGB) =>
  mergeMeshes([
    block([0.62, 0.42, 0.5], WALL, [0, 0, 0]),
    put(
      prism(
        [
          [-0.4, 0],
          [0.4, 0],
          [0, 0.36],
        ],
        -0.33,
        0.33,
        (surface) => (surface === "side" ? roof : shade(WALL, -0.08)),
      ),
      [0, 0.42, 0],
      { rotation: [-Math.PI / 2, 0, 0] },
    ),
    block([0.13, 0.26, 0.03], WOOD, [-0.12, 0, 0.25]),
    block([0.14, 0.14, 0.03], PANE, [0.15, 0.17, 0.25]),
    block([0.09, 0.26, 0.09], shade(roof, -0.2), [0.18, 0.56, 0.06]),
  ]);

// One plank of a bridge, with its two posts of rope.
export const plank = () =>
  mergeMeshes([
    block([0.11, 0.05, 0.56], WOOD, [0, 0, 0]),
    put(cylinder(0.018, 0.22, 5, shade(WOOD, -0.2)), [0, 0, 0.26]),
    put(cylinder(0.018, 0.22, 5, shade(WOOD, -0.2)), [0, 0, -0.26]),
  ]);

// The tree in the middle of the island, for whoever found every hidden seed: golden leaves on a
// dark trunk, with small lanterns of fruit.
export const goldenTree = () => {
  const gold = hexToRgb("#e8b04a");
  const fruit = hexToRgb("#dd6b52");

  return mergeMeshes([
    cylinder(0.1, 0.7, 8, hexToRgb("#7a5136"), { radiusTop: 0.06 }),
    put(ball(0.44, 12, 8, gold), [0, 1, 0]),
    put(ball(0.31, 10, 7, mix(gold, WALL, 0.25)), [0.3, 0.8, 0.12]),
    put(ball(0.31, 10, 7, shade(gold, -0.12)), [-0.28, 0.84, -0.12]),
    ...[0, 1, 2, 3, 4].map((index) => {
      const turn = (index / 5) * Math.PI * 2;

      return put(ball(0.07, 8, 6, fruit), [Math.cos(turn) * 0.46, 0.78, Math.sin(turn) * 0.46]);
    }),
  ]);
};

// The balloon that rises over the island once all four games are done.
export const balloon = () => {
  const cloths = [
    "#df7a63",
    "#f4e6cd",
    "#4d9aa3",
    "#f4e6cd",
    "#e0a24a",
    "#f4e6cd",
    "#86a660",
    "#f4e6cd",
  ].map(hexToRgb);

  return mergeMeshes([
    put(
      ball(0.62, 16, 12, (_, segment) => cloths[Math.floor(segment / 2) % cloths.length] ?? WALL),
      [0, 1.35, 0],
    ),
    put(torus(0.2, 0.025, 12, 6, WOOD), [0, 0.74, 0]),
    block([0.28, 0.2, 0.28], WOOD, [0, 0.2, 0]),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z) =>
        put(cylinder(0.012, 0.4, 4, shade(WOOD, -0.25)), [x * 0.12, 0.38, z * 0.12]),
      ),
    ),
  ]);
};

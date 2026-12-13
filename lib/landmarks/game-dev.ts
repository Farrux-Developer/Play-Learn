// The Game Dev landmark: the Usta ustaxonasi, a master's workshop in a sunlit yard (it leads into
// World Workshop, whose Game Loop station is its wheel). A charxpalak, the wooden water wheel of
// the Fergana canals, stands in a stone-kerbed ariq on two trestles, clay pots on its rim; it
// lifts water into a trough that slopes down on posts to a basin by the workshop, a mud-brick house
// under a flat roof on a veranda of wooden posts. In front, an upright loom on which a pixel
// sprite is woven row by row; beside it two block platforms, and a tiny figure hopping between
// them. The wheel turns one pot per beat, as a game loop ticks.
//
// The plan is drawn with the loom and the wheel's face toward +z, then turned a quarter turn
// (PLAN_TURN) as it stands on the island, so that they show three-quarters on at rest, as the
// Firuza dome's portal does (the island's rest pose is three quarter turns on from the Web
// island's, lib/hero/motion.ts).
import { mix, oklch, type RGB, shade } from "@/lib/landmarks/colour";
import { type Mesh, MeshBuilder, placeMesh } from "@/lib/landmarks/mesh";
import type { Lod, MovingPart } from "@/lib/landmarks/model";
import {
  ball,
  box,
  cylinder,
  lathe,
  type Paint,
  prism,
  ring,
  rod,
  type Surface,
} from "@/lib/landmarks/primitives";
import { LAMP, landmarkTones } from "@/lib/landmarks/tones";
import { type Transform, type Vec2, type Vec3, yawed } from "@/lib/landmarks/vec";

const tones = landmarkTones("game-dev");

// Seasoned wood for the wheel and the loom, a lighter cut for the beams' faces.
const WOOD: RGB = oklch(0.5, 0.065, 52);
const WOOD_LIGHT: RGB = oklch(0.62, 0.075, 62);
const WOOD_DARK = shade(WOOD, -0.3);
// The clay of the pots, a step toward the madder of the detail.
const CLAY = mix(tones.side, tones.detail, 0.35);
// Paxsa, the rammed earth of the house, and its plaster.
const PAXSA: RGB = oklch(0.74, 0.055, 62);
const PAXSA_SHADE = shade(PAXSA, -0.14);
const STONE = tones.ganch;
const STONE_SHADE = shade(tones.ganch, -0.16);
const WATER: RGB = oklch(0.6, 0.085, 220);
const WATER_DEEP = shade(WATER, -0.2);

// The plan turns this far as it stands on the island.
export const PLAN_TURN = Math.PI / 2;

// What each level of detail keeps. The still leaves out the sprite (it is woven only while the
// scene plays), the paddles between the pots, the beam ends, the logs, the bench, the fall of
// water, and the loom's heddle; it draws the wheel with fewer spokes, square pots and fewer sides.
type Detail = {
  readonly rim: number;
  readonly spokes: number;
  readonly pots: number;
  readonly potSides: number;
  readonly roundPots: boolean;
  readonly rodSides: number;
  readonly smallParts: boolean;
  readonly sprite: boolean;
  // The brass: the loom's finials and the wheel's hub caps.
  readonly gilt: boolean;
  readonly crown: readonly [number, number];
};

const DETAIL: Record<Lod, Detail> = {
  scene: {
    rim: 16,
    spokes: 8,
    pots: 12,
    potSides: 6,
    roundPots: true,
    rodSides: 4,
    smallParts: true,
    sprite: true,
    gilt: true,
    crown: [7, 4],
  },
  still: {
    rim: 10,
    spokes: 4,
    pots: 8,
    potSides: 4,
    roundPots: false,
    rodSides: 3,
    smallParts: false,
    sprite: false,
    gilt: false,
    crown: [5, 2],
  },
};

// The plan, before it turns.
export const USTA = {
  // The ariq runs along x: its water between two stone kerbs.
  canal: { z: -0.25, halfWater: 0.1, kerb: 0.05, reach: 1.02, water: 0.03, kerbTop: 0.065 },
  // The wheel's hub, its rim's radius, and the half gap between its two rims.
  wheel: { at: [-0.3, -0.25] as Vec2, hub: 0.53, radius: 0.46, halfGap: 0.05 },
  // The trough behind the wheel: where it takes the water beside the wheel's top and where it
  // pours into the basin, as (x, height of its floor), and the posts under it.
  trough: {
    z: -0.43,
    from: [-0.38, 0.86] as Vec2,
    to: [0.5, 0.24] as Vec2,
    height: 0.05,
    depth: 0.08,
    posts: [-0.35, 0.08, 0.4] as const,
  },
  basin: { at: [0.58, -0.43] as Vec2, size: [0.2, 0.06, 0.18] as Vec3 },
  // The house behind the ariq, and the veranda roof over its front.
  house: { x: [0.0, 0.6] as Vec2, z: [-0.92, -0.62] as Vec2, height: 0.3, porch: -0.52 },
  // The upright loom, facing +z: the centre of its frame, its half width and its height.
  loom: { at: [-0.5, 0.42] as Vec2, half: 0.2, height: 0.56 },
  // The two platforms: where each stands and the height of its top.
  platforms: [
    { at: [0.28, 0.56] as Vec2, top: 0.12 },
    { at: [0.7, 0.26] as Vec2, top: 0.22 },
  ] as const,
  tree: { at: [-0.9, 0.08] as Vec2, size: 0.12 },
} as const;

// How far each brass cap stands out from the hub.
const HUB_CAP = 0.012;

// One beat of the wheel per pot: the game loop's tick.
export const WHEEL_TURN_SECONDS = 12;

// The sprite on the loom, from its top row down: a small lantern robot, the site's mentor.
export const SPRITE = [
  "...#...",
  "..###..",
  ".#####.",
  ".#.#.#.",
  ".#####.",
  "#.###.#",
  ".##.##.",
] as const;

const PIXEL = 0.036;
export const WEAVE_SECONDS = 10;

// A point of the plan as it stands on the island.
const turned = (point: Vec3): Vec3 => yawed(point, PLAN_TURN);

const slab = (
  builder: MeshBuilder,
  [x0, x1]: readonly [number, number],
  [y0, y1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
  paint: Paint,
) =>
  builder.add(box([x1 - x0, y1 - y0, z1 - z0], paint), {
    position: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
  });

const lit =
  (face: RGB, top: RGB, under = face): Paint =>
  (surface: Surface) =>
    surface === "top" ? top : surface === "bottom" ? under : face;

// The ariq: two stone kerbs and the water between them, across the island.
function canal(builder: MeshBuilder) {
  const { z, halfWater, kerb, reach, water, kerbTop } = USTA.canal;
  slab(
    builder,
    [-reach, reach],
    [0, water],
    [z - halfWater, z + halfWater],
    lit(WATER_DEEP, WATER),
  );
  for (const side of [-1, 1]) {
    const inner = z + side * halfWater;
    const outer = inner + side * kerb;
    slab(
      builder,
      [-reach, reach],
      [0, kerbTop],
      [Math.min(inner, outer), Math.max(inner, outer)],
      lit(STONE_SHADE, STONE),
    );
  }
}

// The two trestles that carry the axle, one on each kerb, and the axle itself.
function trestles(builder: MeshBuilder, detail: Detail) {
  const [wx, wz] = USTA.wheel.at;
  const { hub } = USTA.wheel;
  const { halfWater, kerb } = USTA.canal;
  const legs = 0.2;
  for (const side of [-1, 1]) {
    const z = wz + side * (halfWater + kerb / 2);
    for (const lean of [-1, 1]) {
      builder.add(
        rod([wx + lean * legs, 0.06, z], [wx, hub + 0.03, z], 0.017, detail.rodSides, WOOD),
      );
    }
    slab(
      builder,
      [wx - legs * 0.6, wx + legs * 0.6],
      [0.2, 0.235],
      [z - 0.014, z + 0.014],
      WOOD_LIGHT,
    );
  }
  builder.add(
    rod(
      [wx, hub, wz - halfWater - kerb - 0.02],
      [wx, hub, wz + halfWater + kerb + 0.02],
      0.02,
      6,
      WOOD_DARK,
    ),
  );
}

// The height of the trough's floor at `x`, along its slope.
export function troughFloorAt(x: number): number {
  const { from, to } = USTA.trough;

  return from[1] + ((to[1] - from[1]) * (x - from[0])) / (to[0] - from[0]);
}

// The trough: a wooden channel sloping down from beside the wheel's top to the basin, on posts,
// the fall of water at its end, and the basin under it.
function trough(builder: MeshBuilder, detail: Detail) {
  const { z, from, to, height, depth, posts } = USTA.trough;
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const slope = Math.atan2(dy, dx);
  builder.add(box([Math.hypot(dx, dy), height, depth], lit(WOOD, WATER)), {
    rotation: [0, 0, slope],
    position: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + height / 2, z],
  });
  // Each post reaches the trough's underside at its middle.
  const under = height / 2 / Math.cos(slope);
  for (const x of posts) {
    const top = troughFloorAt(x) + height / 2 - under;
    slab(builder, [x - 0.018, x + 0.018], [0, top], [z - 0.018, z + 0.018], lit(WOOD, WOOD_LIGHT));
  }
  const [bx, bz] = USTA.basin.at;
  const [sx, sy, sz] = USTA.basin.size;
  builder.add(box([sx, sy, sz], lit(STONE_SHADE, WATER)), { position: [bx, sy / 2, bz] });
  if (detail.smallParts) {
    slab(builder, [to[0] + 0.005, to[0] + 0.035], [sy, to[1] + 0.02], [z - 0.02, z + 0.02], WATER);
  }
}

// The yard in front of the ariq: a floor of pale fired tiles under the loom and the platforms.
function yard(builder: MeshBuilder) {
  const paving = mix(tones.ganch, tones.top, 0.4);
  builder.add(
    prism(
      [
        [-0.78, -0.04],
        [0.84, -0.04],
        [0.84, 0.6],
        [0.72, 0.72],
        [-0.66, 0.72],
        [-0.78, 0.6],
      ],
      0,
      0.012,
      (surface) => (surface === "top" ? paving : shade(paving, -0.15)),
    ),
  );
}

// The workshop: rammed-earth walls, a door and a latticed window on the yard, a flat roof that
// runs on over a veranda of two posts, and the ends of the roof beams.
function house(builder: MeshBuilder, detail: Detail) {
  const { x, z, height, porch } = USTA.house;
  slab(builder, [x[0], x[1]], [0, height], [z[0], z[1]], lit(PAXSA, PAXSA, PAXSA_SHADE));
  slab(
    builder,
    [x[0] - 0.03, x[1] + 0.03],
    [height, height + 0.035],
    [z[0] - 0.03, porch],
    lit(PAXSA_SHADE, shade(PAXSA, 0.08)),
  );
  for (const px of [x[0] + 0.03, x[1] - 0.03]) {
    slab(
      builder,
      [px - 0.015, px + 0.015],
      [0, height],
      [porch - 0.04, porch - 0.01],
      lit(WOOD, WOOD_LIGHT),
    );
  }
  // The door and the window, on the face toward the yard: a madder frame round warm glass (LAMP,
  // lit at night: the master works late) behind a lattice of three bars.
  const face = z[1];
  slab(builder, [x[0] + 0.12, x[0] + 0.24], [0, 0.2], [face, face + 0.012], WOOD_DARK);
  slab(builder, [x[0] + 0.36, x[0] + 0.5], [0.1, 0.2], [face, face + 0.012], tones.detail);
  slab(builder, [x[0] + 0.375, x[0] + 0.485], [0.115, 0.185], [face + 0.012, face + 0.016], LAMP);
  const bar: [number, number] = [face + 0.016, face + 0.022];
  for (const bx of [x[0] + 0.4117, x[0] + 0.4483]) {
    slab(builder, [bx - 0.004, bx + 0.004], [0.115, 0.185], bar, WOOD_DARK);
  }
  slab(builder, [x[0] + 0.375, x[0] + 0.485], [0.146, 0.154], bar, WOOD_DARK);
  if (detail.smallParts) {
    for (let beam = 0; beam < 6; beam += 1) {
      const bx = x[0] + 0.03 + beam * ((x[1] - x[0] - 0.06) / 5);
      slab(
        builder,
        [bx - 0.012, bx + 0.012],
        [height + 0.006, height + 0.03],
        [porch, porch + 0.025],
        WOOD_DARK,
      );
    }
    // Logs stacked by the wall, for the next wheel.
    for (const [ly, lz] of [
      [0.025, -0.02],
      [0.025, 0.035],
      [0.07, 0.008],
    ] as const) {
      builder.add(
        rod(
          [x[1] + 0.06, ly, z[0] + 0.12 + lz],
          [x[1] + 0.06, ly, z[0] + 0.32 + lz],
          0.024,
          6,
          WOOD_LIGHT,
        ),
      );
    }
  }
}

// The workshop's gilt: brass, a step lighter where it faces up.
const brass: Paint = (surface) => (surface === "top" ? shade(tones.gilt, 0.12) : tones.gilt);

// A turned brass finial: a collar, an onion and a point.
const finial = lathe(
  [
    [0, 0],
    [0.016, 0],
    [0.016, 0.01],
    [0.024, 0.026],
    [0.012, 0.046],
    [0, 0.064],
  ],
  6,
  {
    paint: (surface, segment) =>
      surface === "top"
        ? shade(tones.gilt, 0.12)
        : segment % 2 === 0
          ? tones.gilt
          : shade(tones.gilt, -0.1),
  },
);

// The loom: two uprights on feet, a beam at the top and the cloth beam below, the warp stretched
// between them, and the weaver's bench.
function loom(builder: MeshBuilder, detail: Detail) {
  const [lx, lz] = USTA.loom.at;
  const { half, height } = USTA.loom;
  for (const side of [-1, 1]) {
    const x = lx + side * half;
    slab(
      builder,
      [x - 0.018, x + 0.018],
      [0, height],
      [lz - 0.018, lz + 0.018],
      lit(WOOD, WOOD_LIGHT),
    );
    slab(builder, [x - 0.022, x + 0.022], [0, 0.03], [lz - 0.12, lz + 0.12], lit(WOOD, WOOD_LIGHT));
  }
  builder.add(
    rod(
      [lx - half - 0.04, height - 0.03, lz],
      [lx + half + 0.04, height - 0.03, lz],
      0.022,
      6,
      WOOD_LIGHT,
    ),
  );
  builder.add(rod([lx - half, 0.1, lz], [lx + half, 0.1, lz], 0.022, 6, WOOD_LIGHT));
  // A brass finial on each upright, the master's mark: the workshop's gilt trim.
  if (detail.gilt) {
    for (const side of [-1, 1]) builder.add(finial, { position: [lx + side * half, height, lz] });
  }
  // The warp, a plane of ganch threads between the beams, behind the sprite.
  slab(
    builder,
    [lx - half + 0.03, lx + half - 0.03],
    [0.12, height - 0.05],
    [lz - 0.006, lz + 0.002],
    tones.ganch,
  );
  if (detail.smallParts) {
    builder.add(
      rod([lx - half, 0.47, lz + 0.03], [lx + half, 0.47, lz + 0.03], 0.01, 4, tones.detail),
    );
    slab(
      builder,
      [lx - 0.12, lx + 0.12],
      [0.06, 0.09],
      [lz + 0.18, lz + 0.26],
      lit(WOOD, WOOD_LIGHT),
    );
    for (const side of [-1, 1]) {
      slab(
        builder,
        [lx + side * 0.1 - 0.012, lx + side * 0.1 + 0.012],
        [0, 0.06],
        [lz + 0.21, lz + 0.23],
        WOOD,
      );
    }
  }
}

// The platforms: two blocks of the yard's stone, each under a madder cap.
function platforms(builder: MeshBuilder) {
  for (const { at, top } of USTA.platforms) {
    const [px, pz] = at;
    slab(
      builder,
      [px - 0.08, px + 0.08],
      [0, top - 0.025],
      [pz - 0.08, pz + 0.08],
      lit(STONE_SHADE, STONE),
    );
    slab(
      builder,
      [px - 0.09, px + 0.09],
      [top - 0.025, top],
      [pz - 0.09, pz + 0.09],
      lit(shade(tones.detail, -0.15), tones.detail),
    );
  }
}

// A pomegranate in the corner of the yard: a round crown a step darker than the ground, so it
// stands clear of it.
function tree(builder: MeshBuilder, detail: Detail) {
  const [tx, tz] = USTA.tree.at;
  const { size } = USTA.tree;
  const [around, down] = detail.crown;
  builder.add(cylinder(0.022, 0.12, 5, tones.rock), { position: [tx, 0, tz] });
  builder.add(
    ball(size, around, down, (surface, segment) =>
      surface === "top" ? tones.sideLight : segment % 2 === 0 ? tones.side : tones.sideShade,
    ),
    { position: [tx, 0.12 + size * 0.8, tz] },
  );
}

// The wheel, in the plan and about its own hub: two rims, spokes from a hub to each, and clay
// pots between the rims, their mouths along the turn; paddles between them in the scene.
function wheelMesh(detail: Detail): Mesh {
  const builder = new MeshBuilder();
  const { radius, halfGap } = USTA.wheel;
  // A flat ring stood up about x: its plane is the plan's (x, y), its axis z.
  const rim = ring(radius, 0.04, 0.022, detail.rim, lit(WOOD, WOOD_LIGHT));
  for (const side of [-1, 1]) {
    builder.add(rim, { rotation: [Math.PI / 2, 0, 0], position: [0, 0, side * halfGap] });
    for (let spoke = 0; spoke < detail.spokes; spoke += 1) {
      const angle = (spoke / detail.spokes) * Math.PI * 2;
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      builder.add(
        rod(
          [c * 0.04, s * 0.04, side * halfGap],
          [c * (radius - 0.01), s * (radius - 0.01), side * halfGap],
          0.011,
          detail.rodSides,
          WOOD,
        ),
      );
    }
  }
  // The hub, along the axis, and a brass cap at each end of it.
  const hubHalf = halfGap + 0.02;
  builder.add(cylinder(0.05, hubHalf * 2, 8, lit(WOOD_LIGHT, WOOD_LIGHT)), {
    rotation: [Math.PI / 2, 0, 0],
    position: [0, 0, -hubHalf],
  });
  if (detail.gilt) {
    const cap = cylinder(0.034, HUB_CAP, 8, brass);
    for (const side of [-1, 1]) {
      builder.add(cap, {
        rotation: [Math.PI / 2, 0, 0],
        position: [0, 0, side > 0 ? hubHalf : -hubHalf - HUB_CAP],
      });
    }
  }

  // A pot stands along the tangent at its angle: its axis turns from y to the direction of travel.
  const pot = detail.roundPots
    ? lathe(
        [
          [0, 0],
          [0.02, 0],
          [0.032, 0.03],
          [0.026, 0.056],
          [0.016, 0.064],
          [0, 0.064],
        ],
        detail.potSides,
        {
          paint: (surface, segment, row) =>
            row >= 4
              ? WOOD_DARK
              : surface === "top"
                ? shade(CLAY, 0.1)
                : segment % 2 === 0
                  ? CLAY
                  : shade(CLAY, -0.08),
        },
      )
    : box([0.055, 0.06, 0.06], lit(CLAY, shade(CLAY, 0.1)));
  const potLift = detail.roundPots ? -0.032 : 0;
  for (let index = 0; index < detail.pots; index += 1) {
    const angle = (index / detail.pots) * Math.PI * 2;
    const reach = radius + 0.02;
    const transforms: Transform[] = [
      { position: [0, potLift, 0] },
      {
        rotation: [0, 0, angle],
        position: [Math.cos(angle) * reach, Math.sin(angle) * reach, 0],
      },
    ];
    builder.add(pot, ...transforms);
    if (detail.smallParts) {
      const paddle = angle + Math.PI / detail.pots;
      builder.add(box([0.07, 0.01, halfGap * 2 + 0.02], WOOD_LIGHT), {
        rotation: [0, 0, paddle],
        position: [Math.cos(paddle) * (radius - 0.02), Math.sin(paddle) * (radius - 0.02), 0],
      });
    }
  }

  return builder.build();
}

function wheel(detail: Detail): MovingPart {
  const [wx, wz] = USTA.wheel.at;

  return {
    name: "wheel",
    mesh: placeMesh(wheelMesh(detail), [{ rotation: [0, PLAN_TURN, 0] }]),
    pivot: turned([wx, USTA.wheel.hub, wz]),
    // The plan's z, the wheel's axle, lies along the island's x once the plan has turned.
    motion: { kind: "spin", axis: "x", turnSeconds: WHEEL_TURN_SECONDS, steps: detail.pots },
  };
}

// Where each pixel of the sprite sits on the loom, in the order they are woven: the bottom row
// first, left to right.
export function spritePixels(): Vec3[] {
  const [lx, lz] = USTA.loom.at;
  const rows = SPRITE.length;
  const columns = SPRITE[0].length;
  const bottom = 0.16;
  const pixels: Vec3[] = [];
  for (let row = rows - 1; row >= 0; row -= 1) {
    const line = SPRITE[row] ?? "";
    for (let column = 0; column < columns; column += 1) {
      if (line[column] !== "#") continue;
      pixels.push([
        lx + (column - (columns - 1) / 2) * PIXEL,
        bottom + (rows - 1 - row) * PIXEL,
        lz + 0.008,
      ]);
    }
  }

  return pixels;
}

function sprite(): MovingPart {
  const pixel = box([PIXEL * 0.92, PIXEL * 0.92, 0.012], (surface) =>
    surface === "top" ? shade(tones.detail, 0.15) : tones.detail,
  );

  return {
    name: "sprite",
    mesh: placeMesh(pixel, [{ rotation: [0, PLAN_TURN, 0] }]),
    pivot: [0, 0, 0],
    instances: spritePixels().map((position) => ({ position: turned(position) })),
    motion: { kind: "sequence", periodSeconds: WEAVE_SECONDS, effect: "show" },
  };
}

// The figure: boots, a madder tunic, a ganch face under a dark cap; it stands on its feet.
function figureMesh(): Mesh {
  const builder = new MeshBuilder();
  builder.add(box([0.044, 0.018, 0.034], WOOD_DARK), { position: [0, 0.009, 0] });
  builder.add(box([0.05, 0.05, 0.034], lit(tones.detail, shade(tones.detail, 0.12))), {
    position: [0, 0.043, 0],
  });
  builder.add(ball(0.026, 6, 4, tones.ganch), { position: [0, 0.092, 0] });
  builder.add(box([0.044, 0.016, 0.044], WOOD_DARK), { position: [0, 0.114, 0] });

  return builder.build();
}

export const HOP = { hopSeconds: 1, height: 0.16 } as const;

function figure(): MovingPart {
  const [from, to] = USTA.platforms;
  const start = turned([from.at[0], from.top, from.at[1]]);
  const end = turned([to.at[0], to.top, to.at[1]]);

  return {
    name: "figure",
    mesh: placeMesh(figureMesh(), [{ rotation: [0, PLAN_TURN, 0] }]),
    pivot: start,
    motion: {
      kind: "hop",
      to: [end[0] - start[0], end[1] - start[1], end[2] - start[2]],
      hopSeconds: HOP.hopSeconds,
      height: HOP.height,
    },
  };
}

export function ustaxona(lod: Lod): { body: Mesh; parts: MovingPart[] } {
  const detail = DETAIL[lod];
  const builder = new MeshBuilder();
  yard(builder);
  canal(builder);
  trestles(builder, detail);
  trough(builder, detail);
  house(builder, detail);
  loom(builder, detail);
  platforms(builder);
  tree(builder, detail);

  return {
    body: placeMesh(builder.build(), [{ rotation: [0, PLAN_TURN, 0] }]),
    parts: [wheel(detail), ...(detail.sprite ? [sprite()] : []), figure()],
  };
}

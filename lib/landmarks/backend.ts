// The Backend landmark: the Karvonsaroy, a terracotta brick caravanserai (it leads into
// Warehouse-Server, whose dock is its gate). A ring of rooms round a paved courtyard, their inner
// faces an arcade of pointed arches, the side rooms each under a small dome; round towers at the
// corners; the gate, a brick pishtaq with a turquoise tile frame, its pointed arch over the
// passage, and a guldasta at each corner; a plain gate at the far side. Beside it a sardoba, the
// domed cistern of the caravan roads, under a ribbed dome of turquoise tiles. A road runs in
// through the gate, across the courtyard, out of the far gate and round the side back to the
// front; small crates ride it, one after another, on a 20 s loop.
//
// The plan is drawn with the gate toward +z, then turned half a turn (PLAN_TURN) as it stands on
// the island, so that the gate shows three-quarters on at rest, as the Firuza dome's portal does
// (the island's rest pose is a half turn on from the Web island's, lib/hero/motion.ts).
import { mix, oklch, type RGB, shade } from "@/lib/landmarks/colour";
import { type Mesh, MeshBuilder, placeMesh } from "@/lib/landmarks/mesh";
import type { Lod, MovingPart } from "@/lib/landmarks/model";
import {
  ball,
  box,
  cylinder,
  dome,
  extrude,
  lathe,
  type Paint,
  pointedArch,
  prism,
  rod,
  type Surface,
} from "@/lib/landmarks/primitives";
import { LAMP, landmarkTones } from "@/lib/landmarks/tones";
import { type Vec2, type Vec3, yawed } from "@/lib/landmarks/vec";

const tones = landmarkTones("backend");

// Baked brick is the island's own top colour; its courses step either side of it.
const BRICK = tones.top;
const BRICK_LIGHT = tones.topLight;
const BRICK_SHADE = tones.topShade;
// The paving of the courtyard and the plinth, a pale baked clay, so the walls stand clear of it.
const PAVING: RGB = oklch(0.84, 0.045, 75);
const PAVING_SHADE = shade(PAVING, -0.14);
// The packed earth of the road.
const EARTH = mix(PAVING, tones.side, 0.35);
const TILE = tones.detail;
const TILE_DEEP = shade(tones.detail, -0.22);
const NICHE = mix(tones.niche, tones.rock, 0.25);
const WOOD: RGB = oklch(0.72, 0.075, 70);
const STRAP = shade(WOOD, -0.38);

// The plan turns this far as it stands on the island.
export const PLAN_TURN = Math.PI;

// What each level of detail keeps. The still leaves out the crates (the scene's only moving part),
// the domes over the rooms, the guldastas' cupolas, the bales and the tree in the courtyard, the
// tile frieze, and the far gate's arch; it draws the arcade's arches as plain pointed outlines and
// every round form with fewer sides.
type Detail = {
  readonly tower: number;
  readonly towerBanded: boolean;
  readonly archSteps: number;
  readonly roomDomes: boolean;
  readonly sardoba: number;
  readonly sardobaRows: number;
  readonly drum: number;
  readonly turret: number;
  readonly smallParts: boolean;
  readonly crates: boolean;
};

const DETAIL: Record<Lod, Detail> = {
  scene: {
    tower: 8,
    towerBanded: true,
    archSteps: 3,
    roomDomes: true,
    sardoba: 8,
    sardobaRows: 4,
    drum: 16,
    turret: 6,
    smallParts: true,
    crates: true,
  },
  still: {
    tower: 6,
    towerBanded: false,
    archSteps: 1,
    roomDomes: false,
    sardoba: 6,
    sardobaRows: 2,
    drum: 8,
    turret: 4,
    smallParts: false,
    crates: false,
  },
};

// The plan, before it turns: the gate looks along +z.
export const KARVONSAROY = {
  // The floor of the courtyard and the top of the plinth under the whole building.
  floor: 0.03,
  // The outer walls, round the courtyard: the centre line along x, the half sizes, the rooms'
  // depth, and the height of the walls.
  centreX: 0.05,
  halfX: 0.42,
  halfZ: 0.6,
  rooms: 0.13,
  height: 0.33,
  // The passage through each gate: half its width, and its height over the floor.
  passage: { half: 0.1, height: 0.2 },
  // The gate rises well over the walls, its niche round the passage: the niche's half width,
  // where its arch springs and how far it rises.
  gate: { half: 0.21, top: 0.8, front: 0.7, back: 0.45 },
  niche: { half: 0.13, spring: 0.43, rise: 0.17 },
  farGate: { half: 0.16, top: 0.44, front: -0.68, back: -0.45 },
  tower: { radius: 0.085, top: 0.46 },
  // The sardoba: its drum's radius and height, its dome, and where it stands.
  sardoba: { at: [-0.74, 0.18] as Vec2, radius: 0.25, drum: 0.1, dome: 0.5 },
  // Arches of the arcade on each long side of the courtyard.
  arcade: 5,
} as const;

// The road, in the plan: in through the gate, across the courtyard, out through the far gate,
// and back round the side, a closed loop at the height of the floor. Crates sit on it.
const ROAD_POINTS: readonly Vec2[] = [
  [0.05, 0.92],
  [0.05, -0.92],
  [0.5, -0.92],
  [0.8, -0.62],
  [0.8, 0.62],
  [0.5, 0.92],
];

// The loop in the island's space, as the crates ride it.
export const CRATE_PATH: readonly Vec3[] = ROAD_POINTS.map(([x, z]) =>
  yawed([x, KARVONSAROY.floor, z], PLAN_TURN),
);

export const CRATES = { count: 10, loopSeconds: 20, size: 0.085 } as const;

// A box from one corner of the plan to the other.
function slab(
  builder: MeshBuilder,
  [x0, x1]: readonly [number, number],
  [y0, y1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
  paint: Paint,
) {
  builder.add(box([x1 - x0, y1 - y0, z1 - z0], paint), {
    position: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
  });
}

// Brick: the face in brick, the top a course lighter (the roofs and the ledges catch the sky).
const brick: Paint = (surface: Surface) =>
  surface === "top" ? BRICK_LIGHT : surface === "bottom" ? BRICK_SHADE : BRICK;

// The plinth, the rooms round the courtyard with the passages through them, the parapet, and a
// tile frieze.
function walls(builder: MeshBuilder) {
  const { floor, centreX, halfX, halfZ, rooms, height, passage } = KARVONSAROY;
  const [x0, x1] = [centreX - halfX, centreX + halfX];
  const [gx0, gx1] = [centreX - passage.half, centreX + passage.half];
  const plinth: Paint = (surface) => (surface === "top" ? PAVING : PAVING_SHADE);
  slab(builder, [x0 - 0.03, x1 + 0.03], [0, floor], [-halfZ - 0.03, halfZ + 0.03], plinth);

  const up: [number, number] = [floor, height];
  // The long sides, whole.
  slab(builder, [x0, x0 + rooms], up, [-halfZ + rooms, halfZ - rooms], brick);
  slab(builder, [x1 - rooms, x1], up, [-halfZ + rooms, halfZ - rooms], brick);
  // The ends, either side of a passage, with a lintel over it.
  for (const [z0, z1] of [
    [halfZ - rooms, halfZ],
    [-halfZ, -halfZ + rooms],
  ] as const) {
    slab(builder, [x0, gx0], up, [z0, z1], brick);
    slab(builder, [gx1, x1], up, [z0, z1], brick);
    slab(builder, [gx0, gx1], [floor + passage.height, height], [z0, z1], brick);
  }

  // The parapet: a course of lighter brick round the top, a little proud of the walls.
  const cap = (surface: Surface) => (surface === "bottom" ? BRICK_SHADE : BRICK_LIGHT);
  const top: [number, number] = [height, height + 0.025];
  slab(builder, [x0 - 0.01, x0 + rooms], top, [-halfZ - 0.01, halfZ + 0.01], cap);
  slab(builder, [x1 - rooms, x1 + 0.01], top, [-halfZ - 0.01, halfZ + 0.01], cap);
  for (const z of [halfZ, -halfZ]) {
    const [z0, z1] = z > 0 ? [z - rooms, z + 0.01] : [z - 0.01, z + rooms];
    slab(builder, [x0 + rooms, x1 - rooms], top, [z0, z1], cap);
  }

  // A frieze of turquoise tile round the outside, under the parapet.
  const frieze: [number, number] = [height - 0.05, height - 0.032];
  const proud = 0.006;
  const tile = (surface: Surface) => (surface === "top" ? shade(TILE, 0.15) : TILE);
  slab(builder, [x0 - proud, x0 + 0.01], frieze, [-halfZ, halfZ], tile);
  slab(builder, [x1 - 0.01, x1 + proud], frieze, [-halfZ, halfZ], tile);
  slab(builder, [x0, x1], frieze, [halfZ - 0.01, halfZ + proud], tile);
  slab(builder, [x0, x1], frieze, [-halfZ - proud, -halfZ + 0.01], tile);
}

// The arcade: a pointed arch for each room, opening on the courtyard, on all four inner faces.
function arcade(builder: MeshBuilder, detail: Detail) {
  const { floor, centreX, halfX, halfZ, rooms, passage, arcade: count } = KARVONSAROY;
  const arch = extrude(pointedArch(0.12, 0.11, 0.07, detail.archSteps), 0.02, NICHE);
  const [inner0, inner1] = [centreX - halfX + rooms, centreX + halfX - rooms];
  const innerZ = halfZ - rooms;
  const proud = 0.004;
  const span = (innerZ * 2) / count;
  for (let index = 0; index < count; index += 1) {
    const z = -innerZ + span * (index + 0.5);
    // On the west face, looking +x; on the east face, looking -x.
    builder.add(arch, { rotation: [0, Math.PI / 2, 0], position: [inner0 + proud, floor, z] });
    builder.add(arch, { rotation: [0, -Math.PI / 2, 0], position: [inner1 - proud, floor, z] });
  }
  // Either side of each passage, on the inner faces of the ends.
  const beside = (inner1 - (centreX + passage.half)) / 2 + centreX + passage.half;
  for (const x of [beside, 2 * centreX - beside]) {
    builder.add(arch, { position: [x, floor, -innerZ + proud] });
    builder.add(arch, { rotation: [0, Math.PI, 0], position: [x, floor, innerZ - proud] });
  }
}

// A small dome over each room of the long sides, as the cells of the caravan roads were roofed.
function roomDomes(builder: MeshBuilder) {
  const { centreX, halfX, halfZ, rooms, height, arcade: count } = KARVONSAROY;
  const cupola = dome({
    radius: 0.048,
    height: 0.05,
    rows: 2,
    segments: 6,
    paint: (surface) => (surface === "bottom" ? BRICK_SHADE : BRICK_LIGHT),
  });
  const innerZ = halfZ - rooms;
  const span = (innerZ * 2) / count;
  for (let index = 0; index < count; index += 1) {
    const z = -innerZ + span * (index + 0.5);
    for (const x of [centreX - halfX + rooms / 2, centreX + halfX - rooms / 2]) {
      builder.add(cupola, { position: [x, height + 0.025, z] });
    }
  }
}

// A round tower at each corner: a plinth, a shaft that tapers in fluted brick, a cornice and a
// flat top.
function towers(builder: MeshBuilder, detail: Detail) {
  const { centreX, halfX, halfZ, floor } = KARVONSAROY;
  const { radius, top } = KARVONSAROY.tower;
  const profile: Vec2[] = detail.towerBanded
    ? [
        [0, 0],
        [radius, 0],
        [radius, floor + 0.05],
        [radius - 0.01, floor + 0.05],
        [radius - 0.02, top - 0.07],
        [radius - 0.012, top - 0.07],
        [radius - 0.012, top - 0.05],
        [radius - 0.02, top - 0.05],
        [radius - 0.02, top - 0.03],
        [radius - 0.004, top - 0.03],
        [radius - 0.004, top],
        [0, top],
      ]
    : [
        [0, 0],
        [radius, 0],
        [radius - 0.02, top - 0.03],
        [radius - 0.004, top - 0.03],
        [radius - 0.004, top],
        [0, top],
      ];
  // Rows from the bottom cap: the plinth, then the shaft (its segments alternate, as fluted
  // brick does), the tile band in the scene, and the cornice; the top cap.
  const rowsScene: RGB[] = [
    PAVING_SHADE,
    PAVING_SHADE,
    PAVING,
    BRICK,
    BRICK_LIGHT,
    TILE,
    BRICK_LIGHT,
    BRICK,
    BRICK_SHADE,
    BRICK_LIGHT,
    BRICK_LIGHT,
  ];
  const rowsStill: RGB[] = [PAVING_SHADE, BRICK, BRICK_SHADE, BRICK_LIGHT, BRICK_LIGHT];
  const rows = detail.towerBanded ? rowsScene : rowsStill;
  const paint: Paint = (_surface, segment, row) => {
    const colour = rows[Math.min(row + 1, rows.length - 1)] ?? BRICK;

    return colour === BRICK && segment % 2 === 1 ? BRICK_SHADE : colour;
  };
  const tower = lathe(profile, detail.tower, { paint, phase: Math.PI / detail.tower });
  for (const x of [centreX - halfX, centreX + halfX]) {
    for (const z of [halfZ, -halfZ]) builder.add(tower, { position: [x, 0, z] });
  }
}

// The gate: a pishtaq that towers over the walls. A tall pointed niche, deep in shadow, holds the
// passage and a muqarnas hood under its point; a turquoise tile frame runs round it, with a band
// over the arch and a tile in each spandrel; a cap, and a banded guldasta at each front corner
// under a turquoise cupola.
function gate(builder: MeshBuilder, detail: Detail) {
  const { floor, centreX, passage, niche } = KARVONSAROY;
  const { half, top, front, back } = KARVONSAROY.gate;
  const [gx0, gx1] = [centreX - passage.half, centreX + passage.half];
  const passageTop = floor + passage.height;
  slab(builder, [centreX - half, gx0], [floor, top], [back, front], brick);
  slab(builder, [gx1, centreX + half], [floor, top], [back, front], brick);
  slab(builder, [gx0, gx1], [passageTop, top], [back, front], brick);
  slab(
    builder,
    [centreX - half - 0.02, centreX + half + 0.02],
    [top, top + 0.03],
    [back - 0.02, front + 0.02],
    // A ganch cornice round a roof of light brick.
    (surface) =>
      surface === "bottom" ? BRICK_SHADE : surface === "top" ? BRICK_LIGHT : tones.ganch,
  );

  // The niche, standing proud of the face: its pointed head over the passage, and a strip of it
  // either side of the passage down to the floor. The still keeps the arch's curve: it is the
  // gate's whole face.
  const depth = 0.014;
  const inFront: [number, number] = [front, front + depth];
  builder.add(
    extrude(
      pointedArch(
        niche.half * 2,
        niche.spring - passage.height,
        niche.rise,
        Math.max(2, detail.archSteps),
      ),
      depth,
      NICHE,
    ),
    { position: [centreX, passageTop, front + depth / 2] },
  );
  for (const side of [-1, 1]) {
    const [a, b] = [centreX + side * passage.half, centreX + side * niche.half];
    slab(builder, [Math.min(a, b), Math.max(a, b)], [floor, passageTop], inFront, NICHE);
  }
  // The hood: steps of ganch and tile corbelling out under the niche's point, the highest the
  // narrowest and furthest out.
  const apex = floor + niche.spring + niche.rise;
  const steps = [
    [0.15, 0.008],
    [0.1, 0.014],
    [0.055, 0.02],
  ] as const;
  steps.slice(detail.archSteps > 1 ? 0 : 1).forEach(([width, out], index) => {
    const y = apex - 0.115 + index * 0.034;
    slab(
      builder,
      [centreX - width / 2, centreX + width / 2],
      [y, y + 0.03],
      [front + depth, front + depth + out],
      index % 2 === 0 ? tones.ganch : TILE,
    );
  });

  // The tile frame: two jambs and a band over the arch, and a tile in each spandrel.
  const face: [number, number] = [front, front + 0.012];
  const frame: Paint = (surface) => (surface === "top" ? shade(TILE, 0.15) : TILE);
  const [inner, outer] = [niche.half + 0.03, half - 0.012];
  slab(builder, [centreX - outer, centreX - inner], [floor, top - 0.1], face, frame);
  slab(builder, [centreX + inner, centreX + outer], [floor, top - 0.1], face, frame);
  slab(builder, [centreX - outer, centreX + outer], [top - 0.15, top - 0.1], face, frame);
  for (const side of [-1, 1]) {
    builder.add(box([0.032, 0.032, 0.012], TILE_DEEP), {
      position: [centreX + side * (niche.half - 0.01), apex, front + 0.006],
    });
  }

  if (detail.smallParts) gateLamps(builder, detail);

  // The guldastas: a shaft, a turquoise band at the height of the cap, a slimmer lantern above.
  const turret = detail.towerBanded
    ? lathe(
        [
          [0, 0],
          [0.038, 0],
          [0.038, 0.3],
          [0.031, 0.3],
          [0.031, top - 0.03],
          [0.04, top - 0.03],
          [0.04, top + 0.02],
          [0.03, top + 0.02],
          [0.03, top + 0.1],
          [0, top + 0.1],
        ],
        detail.turret,
        {
          paint: (_surface, _segment, row) =>
            [PAVING_SHADE, BRICK, BRICK_LIGHT, BRICK, BRICK_SHADE, TILE, BRICK_LIGHT, BRICK_LIGHT][
              Math.min(row + 1, 7)
            ] ?? BRICK,
        },
      )
    : cylinder(0.034, top + 0.1, detail.turret, (surface) =>
        surface === "top" ? BRICK_LIGHT : BRICK,
      );
  const cupola = dome({
    radius: 0.042,
    height: 0.055,
    rows: detail.smallParts ? 2 : 1,
    segments: detail.turret,
    paint: (surface) => (surface === "bottom" ? TILE_DEEP : TILE),
  });
  for (const side of [-1, 1]) {
    const x = centreX + side * half;
    builder.add(turret, { position: [x, 0, front] });
    builder.add(cupola, { position: [x, top + 0.1, front] });
  }
}

// The two lanterns that hang either side of the passage, each from an iron bracket on the tile
// frame: a cap and a foot of iron round a body of warm glass (LAMP), which the scene lights at
// night, so the caravans find the gate after dark.
export const GATE_LAMPS = { x: 0.18, y: 0.2, out: 0.045, height: 0.075 } as const;

function gateLamps(builder: MeshBuilder, detail: Detail) {
  const { floor, centreX } = KARVONSAROY;
  const { front } = KARVONSAROY.gate;
  const { x, y, out, height } = GATE_LAMPS;
  const face = front + 0.012;
  const iron = STRAP;
  const lantern = lathe(
    [
      [0, 0],
      [0.012, 0],
      [0.02, 0.012],
      [0.02, 0.05],
      [0.014, 0.058],
      [0.006, height],
      [0, height],
    ],
    detail.turret,
    // Bands from the foot up: the foot's flare, the glass, the shoulder and the cap.
    { paint: (_surface, _segment, row) => (row === 1 ? LAMP : iron) },
  );
  for (const side of [-1, 1]) {
    const lx = centreX + side * x;
    const top = floor + y + height;
    builder.add(rod([lx, top - 0.004, face], [lx, top - 0.004, face + out], 0.006, 4, iron));
    builder.add(lantern, { position: [lx, floor + y, face + out] });
  }
}

// The far gate: lower and plain, a brick frame round the passage.
function farGate(builder: MeshBuilder, detail: Detail) {
  const { floor, centreX, passage } = KARVONSAROY;
  const { half, top, front, back } = KARVONSAROY.farGate;
  const [gx0, gx1] = [centreX - passage.half, centreX + passage.half];
  slab(builder, [centreX - half, gx0], [floor, top], [front, back], brick);
  slab(builder, [gx1, centreX + half], [floor, top], [front, back], brick);
  slab(builder, [gx0, gx1], [floor + passage.height, top], [front, back], brick);
  if (detail.smallParts) {
    builder.add(
      extrude(pointedArch(passage.half * 2, 0.02, 0.12, detail.archSteps), 0.014, NICHE),
      {
        rotation: [0, Math.PI, 0],
        position: [centreX, floor + passage.height, front - 0.007],
      },
    );
  }
}

// The sardoba: a brick drum round the cistern, a tall ribbed dome of turquoise tiles drawing to a
// point, a ganch lantern with a gilt finial, and a small portal toward the road.
function sardoba(builder: MeshBuilder, detail: Detail) {
  const { at, radius, drum, dome: height } = KARVONSAROY.sardoba;
  const [sx, sz] = at;
  builder.add(
    lathe(
      [
        [0, 0],
        [radius + 0.02, 0],
        [radius + 0.02, 0.025],
        [radius, 0.025],
        [radius, drum],
        [0, drum],
      ],
      detail.drum,
      {
        paint: (surface, segment, row) =>
          row <= 1
            ? PAVING_SHADE
            : surface === "top"
              ? BRICK_LIGHT
              : segment % 2 === 0
                ? BRICK
                : BRICK_SHADE,
      },
    ),
    { position: [sx, 0, sz] },
  );
  // The lowest row of the dome is brick, the rest turquoise tile, crests and grooves.
  builder.add(
    dome({
      radius: radius - 0.01,
      height,
      ribs: detail.sardoba,
      ribDepth: 0.06,
      rows: detail.sardobaRows,
      paint: (surface, segment, row) =>
        surface === "bottom" || row <= 0
          ? BRICK_SHADE
          : row === 1 && detail.sardobaRows > 2
            ? BRICK
            : segment % 2 === 0
              ? TILE
              : TILE_DEEP,
    }),
    { position: [sx, drum, sz] },
  );
  const crown = drum + height;
  builder.add(cylinder(0.035, 0.05, 6, tones.ganch), { position: [sx, crown - 0.02, sz] });
  builder.add(rod([sx, crown + 0.03, sz], [sx, crown + 0.14, sz], 0.01, 4, tones.gilt));
  if (detail.smallParts)
    builder.add(ball(0.022, 6, 4, tones.gilt), { position: [sx, crown + 0.1, sz] });

  // The portal: a brick block on the drum, toward +z, with its dark pointed door.
  const face = sz + radius + 0.04;
  slab(builder, [sx - 0.09, sx + 0.09], [0, 0.26], [sz + radius - 0.06, face], brick);
  builder.add(extrude(pointedArch(0.09, 0.1, 0.06, detail.archSteps), 0.012, NICHE), {
    position: [sx, 0.02, face + 0.006],
  });
}

// The road: packed earth along the loop outside the walls, from the gate round to the far gate.
function road(builder: MeshBuilder) {
  const { floor } = KARVONSAROY;
  const width = 0.13;
  const paint: Paint = (surface) => (surface === "top" ? EARTH : shade(EARTH, -0.15));
  // Outside the plinth only: the stubs to the gates and the loop round the east side.
  const legs: [Vec2, Vec2][] = [
    [
      [0.05, 0.92],
      [0.05, 0.73],
    ],
    [
      [0.05, -0.73],
      [0.05, -0.92],
    ],
  ];
  for (let index = 1; index < ROAD_POINTS.length; index += 1) {
    legs.push([ROAD_POINTS[index], ROAD_POINTS[(index + 1) % ROAD_POINTS.length]]);
  }
  for (const [from, to] of legs) {
    const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
    const size = Math.hypot(dx, dz);
    // Each leg runs on half the road's width past its ends, so that the corners close.
    const [ux, uz] = [dx / size, dz / size];
    const [nx, nz] = [-uz * (width / 2), ux * (width / 2)];
    const [ax, az] = [from[0] - ux * (width / 2), from[1] - uz * (width / 2)];
    const [bx, bz] = [to[0] + ux * (width / 2), to[1] + uz * (width / 2)];
    builder.add(
      prism(
        [
          [ax + nx, az + nz],
          [ax - nx, az - nz],
          [bx - nx, bz - nz],
          [bx + nx, bz + nz],
        ],
        0,
        floor - 0.002,
        paint,
      ),
    );
  }
}

// Small things in the courtyard: bales against the west rooms and a well in a corner.
function courtyard(builder: MeshBuilder) {
  const { floor, centreX, halfX, halfZ, rooms } = KARVONSAROY;
  const inner0 = centreX - halfX + rooms;
  const bale: Paint = (surface) => (surface === "top" ? shade(WOOD, 0.1) : shade(WOOD, -0.1));
  for (const [x, z, y] of [
    [inner0 + 0.06, -0.3, 0],
    [inner0 + 0.06, -0.2, 0],
    [inner0 + 0.06, -0.25, 0.05],
  ] as const) {
    builder.add(box([0.07, 0.05, 0.08], bale), { position: [x, floor + y + 0.025, z] });
  }
  const well: Vec3 = [centreX + halfX - rooms - 0.08, floor, halfZ - rooms - 0.1];
  builder.add(
    lathe(
      [
        [0, 0],
        [0.045, 0],
        [0.045, 0.05],
        [0.032, 0.05],
        [0.032, 0.035],
        [0, 0.035],
      ],
      8,
      {
        paint: (surface, _segment, row) =>
          row >= 3 ? NICHE : surface === "top" ? tones.ganch : PAVING_SHADE,
      },
    ),
    { position: well },
  );
}

// A crate: a box of light wood with a dark strap round it, standing on its base; the road's
// heading turns it.
function crateMesh(): Mesh {
  const { size } = CRATES;
  const builder = new MeshBuilder();
  builder.add(
    box([size, size * 0.85, size], (surface) => (surface === "top" ? shade(WOOD, 0.12) : WOOD)),
    { position: [0, (size * 0.85) / 2, 0] },
  );
  builder.add(box([size + 0.008, 0.014, size + 0.008], STRAP), {
    position: [0, size * 0.42, 0],
  });

  return builder.build();
}

function crates(): MovingPart {
  return {
    name: "crates",
    mesh: crateMesh(),
    pivot: [0, 0, 0],
    instances: Array.from({ length: CRATES.count }, () => ({})),
    motion: { kind: "travel", path: CRATE_PATH, loopSeconds: CRATES.loopSeconds, closed: true },
  };
}

export function karvonsaroy(lod: Lod): { body: Mesh; parts: MovingPart[] } {
  const detail = DETAIL[lod];
  const builder = new MeshBuilder();
  walls(builder);
  arcade(builder, detail);
  if (detail.roomDomes) roomDomes(builder);
  towers(builder, detail);
  gate(builder, detail);
  farGate(builder, detail);
  sardoba(builder, detail);
  road(builder);
  if (detail.smallParts) courtyard(builder);

  return {
    body: placeMesh(builder.build(), [{ rotation: [0, PLAN_TURN, 0] }]),
    parts: detail.crates ? [crates()] : [],
  };
}

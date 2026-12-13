// The Web landmark: Firuza, a turquoise dome city (it leads into Coder City). A madrasa hall
// on a plinth carries a drum, a muqarnas cornice and a ribbed melon dome with its wood finial;
// a pishtaq portal faces the front with its pointed niche, a muqarnas hood, and a tile panel that
// is a row of flex-like blocks between two guldasta turrets; a minaret with a stepped gallery
// stands behind; a street of small flat-roofed houses runs down one side, one with a trading
// dome; a hauz (pool) and two mulberries sit in front. At night the windows light saffron, one
// by one, on a 4 s loop.
//
// The island's space: its top is flat at y = 0, the front (+z) is the portal's side, and
// everything stays inside ISLAND_INNER_RADIUS of the axis.
import { mix, oklch, type RGB, shade } from "@/lib/landmarks/colour";
import { type Mesh, MeshBuilder } from "@/lib/landmarks/mesh";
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
  rod,
  stepped,
  type Surface,
} from "@/lib/landmarks/primitives";
import { landmarkTones } from "@/lib/landmarks/tones";
import type { Transform, Vec2, Vec3 } from "@/lib/landmarks/vec";

const tones = landmarkTones("web");

// Baked plaster, warmer than ganch: the walls of the city. Ganch stays for trim and paving.
const SAND: RGB = oklch(0.84, 0.045, 75);
const SAND_SHADE = shade(SAND, -0.1);
// The deep tile of bands and the inside of a niche: lapis-dark, toward the island's side.
const NICHE_TILE = mix(tones.niche, tones.side, 0.3);
const WOOD = mix(tones.rock, tones.detail, 0.3);

// What each level of detail keeps. The still drops the small parts, the hood's smallest step,
// the niches on every other face of the hall, the tile bands of the minaret and the turrets,
// the windows of the houses and the lantern, and a third of the drum's; it draws every round
// form with fewer sides and rows, and the windows as plain panes.
type Detail = {
  readonly domeRibs: number;
  readonly domeRows: number;
  readonly drum: number;
  readonly minaret: number;
  readonly turret: number;
  readonly crown: readonly [number, number];
  // The finial's jewel, the doors, the step before the portal, the pool's inner water.
  readonly smallParts: boolean;
  readonly hood: number;
  readonly houseDome: number;
  readonly banded: boolean;
  readonly nicheSteps: number;
  // A niche on every face of the hall, or on every other.
  readonly nicheEvery: number;
  readonly tiers: number;
  readonly archedPanes: boolean;
  readonly allWindows: boolean;
  readonly drumWindowEvery: number;
  // Rows of the small cupolas over the turrets and the minaret.
  readonly cupolaRows: number;
};

const DETAIL: Record<Lod, Detail> = {
  scene: {
    domeRibs: 12,
    domeRows: 6,
    drum: 16,
    minaret: 12,
    turret: 8,
    crown: [7, 4],
    smallParts: true,
    hood: 3,
    houseDome: 8,
    banded: true,
    nicheSteps: 3,
    nicheEvery: 1,
    tiers: 3,
    archedPanes: true,
    allWindows: true,
    drumWindowEvery: 2,
    cupolaRows: 2,
  },
  still: {
    domeRibs: 6,
    domeRows: 3,
    drum: 12,
    minaret: 6,
    turret: 5,
    crown: [5, 2],
    smallParts: false,
    hood: 2,
    houseDome: 6,
    banded: false,
    nicheSteps: 1,
    nicheEvery: 2,
    tiers: 2,
    archedPanes: false,
    allWindows: false,
    drumWindowEvery: 3,
    cupolaRows: 1,
  },
};

// The plan, in the island's space.
export const FIRUZA = {
  plinth: { size: [1, 0.06, 1.1] as Vec3, centre: [0, 0.03, -0.04] as Vec3 },
  // The madrasa's octagonal hall, its drum, the muqarnas cornice and the dome over them.
  hall: { centre: [0, -0.12] as Vec2, radius: 0.5, top: 0.52 },
  drum: { radius: 0.34, top: 0.8 },
  cornice: { top: 0.885 },
  dome: { radius: 0.4, height: 0.55, swell: 0.1 },
  // The portal's face looks along +z.
  portal: { width: 0.72, height: 1.02, depth: 0.16, z: 0.36 },
  minaret: { at: [-0.72, -0.42] as Vec2 },
  // The street: houses in a line along x = 0.74, each [z, half width along x, height].
  street: {
    x: 0.74,
    halfDepth: 0.14,
    houses: [
      [-0.58, 0.13, 0.3],
      [-0.26, 0.12, 0.38],
      [0.06, 0.14, 0.28],
      [0.38, 0.12, 0.33],
    ] as const,
    // The house that carries a small trading dome.
    domed: 1,
  },
  hauz: { centre: [-0.66, 0.62] as Vec2, size: [0.32, 0.28] as Vec2 },
  trees: [
    [-0.92, 0.18, 0.11],
    [0.35, 0.8, 0.1],
  ] as const,
} as const;

// Which way a part faces when its front (+z) should look toward angle `theta` round the axis
// (the angle measured as the lathe measures it: +x at 0, +z at a quarter turn).
const facing = (theta: number) => Math.PI / 2 - theta;

// Bands of a turned form: one colour per row of its profile, from the bottom cap (row -1) up
// to the top cap; with `alternate`, that colour's rows are striped segment by segment.
const bands =
  (colours: readonly RGB[], alternate?: RGB): Paint =>
  (_surface: Surface, segment: number, row: number) => {
    const colour = colours[Math.min(row + 1, colours.length - 1)] ?? SAND;

    return alternate && colour === alternate && segment % 2 === 1 ? shade(colour, 0.1) : colour;
  };

// The hall: an octagon on the plinth, a plain wall, a tile band, a parapet; a pointed niche
// on each face but the portal's.
function hall(builder: MeshBuilder, detail: Detail) {
  const { centre, radius, top } = FIRUZA.hall;
  const base = FIRUZA.plinth.size[1];
  const profile: Vec2[] = [
    [0, base],
    [radius, base],
    [radius, 0.36],
    [radius, 0.44],
    [radius, top],
    [0, top],
  ];
  builder.add(
    lathe(profile, 8, {
      paint: bands([SAND, SAND, tones.side, SAND, SAND], tones.side),
      phase: Math.PI / 8,
    }),
    { position: [centre[0], 0, centre[1]] },
  );

  // The faces' centres sit a quarter turn apart from +z, an eighth of a turn between them.
  const flat = radius * Math.cos(Math.PI / 8);
  const niche = extrude(pointedArch(0.16, 0.12, 0.08, detail.nicheSteps), 0.02, NICHE_TILE);
  for (let face = 0; face < 8; face += 1) {
    const theta = Math.PI / 2 + (face * Math.PI) / 4;
    // The portal covers the front face.
    if (face === 0 || face % detail.nicheEvery !== 0) continue;
    builder.add(niche, {
      rotation: [0, facing(theta), 0],
      position: [
        centre[0] + Math.cos(theta) * (flat + 0.004),
        base + 0.08,
        centre[1] + Math.sin(theta) * (flat + 0.004),
      ],
    });
  }
}

// The drum with its tile band, the muqarnas cornice stepping out under the dome, the ribbed
// melon dome that overhangs it, and the wood finial.
function domeAndDrum(builder: MeshBuilder, detail: Detail) {
  const [cx, cz] = FIRUZA.hall.centre;
  const at = (y: number): Transform => ({ position: [cx, y, cz] });
  const { radius, top } = FIRUZA.drum;
  const hallTop = FIRUZA.hall.top;
  builder.add(
    lathe(
      [
        [0, hallTop],
        [radius, hallTop],
        [radius, 0.74],
        [radius, top],
        [0, top],
      ],
      detail.drum,
      { paint: bands([SAND, SAND, NICHE_TILE, tones.side], NICHE_TILE) },
    ),
    at(0),
  );

  // Three tiers, each stepping out (two in the still, as deep).
  const reaches = detail.tiers === 3 ? [0.36, 0.385, 0.41] : [0.37, 0.41];
  const tiers = reaches.map((reach) => ({ radius: reach, height: 0.085 / reaches.length }));
  builder.add(
    // Bands alternate plaster and tile; the ledges between them are in shade.
    stepped(tiers, detail.drum, (_surface, _segment, row) =>
      row < 0 ? SAND : row % 2 === 1 ? tones.side : row % 4 === 0 ? tones.ganch : tones.top,
    ),
    at(top),
  );

  // A glaze a step lighter than the ground, so the dome stands clear of the island's top.
  const [crest, groove] = [shade(tones.top, 0.3), shade(tones.top, 0.12)];
  builder.add(
    dome({
      radius: FIRUZA.dome.radius,
      height: FIRUZA.dome.height,
      swell: FIRUZA.dome.swell,
      ribs: detail.domeRibs,
      ribDepth: 0.07,
      rows: detail.domeRows,
      paint: (surface, segment) =>
        surface === "bottom" ? tones.side : segment % 2 === 0 ? crest : groove,
    }),
    at(FIRUZA.cornice.top),
  );

  const crown = FIRUZA.cornice.top + FIRUZA.dome.height;
  builder.add(rod([cx, crown - 0.02, cz], [cx, crown + 0.2, cz], 0.012, 4, tones.wood));
  if (detail.smallParts) {
    builder.add(ball(0.03, 6, 4, tones.wood), at(crown + 0.08));
    builder.add(ball(0.022, 6, 4, tones.wood), at(crown + 0.15));
  }
}

// The pishtaq: a tall block before the hall, its tile border, the pointed niche with a door, a
// muqarnas hood of steps corbelling out as they rise, the row of flex-like tiles over the arch,
// a cornice, and a guldasta turret at each front corner.
function portal(builder: MeshBuilder, detail: Detail) {
  const { width, height, depth, z } = FIRUZA.portal;
  const base = FIRUZA.plinth.size[1];
  const front = z + depth / 2;
  builder.add(box([width, height, depth], SAND), { position: [0, base + height / 2, z] });
  builder.add(box([width + 0.04, 0.03, depth + 0.04], tones.ganch), {
    position: [0, base + height + 0.015, z],
  });

  // Layers stand proud of the face one after another: border, niche, then what is in the niche.
  const border = { width: 0.6, height: 0.92, depth: 0.016 };
  builder.add(box([border.width, border.height, border.depth], tones.side), {
    position: [0, base + 0.02 + border.height / 2, front + border.depth / 2],
  });
  const nicheFront = front + border.depth;
  const arch = { width: 0.4, spring: 0.4, rise: 0.26 };
  builder.add(extrude(pointedArch(arch.width, arch.spring, arch.rise, 3), 0.016, NICHE_TILE), {
    position: [0, base + 0.02, nicheFront + 0.008],
  });
  const inNiche = nicheFront + 0.016;
  if (detail.smallParts) {
    builder.add(box([0.13, 0.22, 0.012], WOOD), { position: [0, base + 0.13, inNiche + 0.006] });
  }

  // The hood: the highest step is the narrowest and stands furthest out.
  const steps = [
    [0.22, 0.012],
    [0.15, 0.02],
    [0.08, 0.028],
  ] as const;
  steps.slice(0, detail.hood).forEach(([stepWidth, stepDepth], index) => {
    builder.add(box([stepWidth, 0.034, stepDepth], index % 2 === 0 ? tones.ganch : tones.top), {
      position: [0, base + 0.53 + index * 0.04, inNiche + stepDepth / 2],
    });
  });

  // The tile panel over the arch: five blocks in a row, spaced evenly, as flex items are.
  const tiles = [tones.top, tones.detail, tones.ganch, tones.detail, tones.top];
  tiles.forEach((colour, index) => {
    builder.add(box([0.075, 0.075, 0.014], colour), {
      position: [(index - 2) * 0.1, base + 0.8, nicheFront + 0.007],
    });
  });

  // The guldasta turrets, banded, each under a small cupola.
  const turret = detail.banded
    ? lathe(
        [
          [0, 0],
          [0.045, 0],
          [0.045, 0.26],
          [0.038, 0.26],
          [0.038, 0.86],
          [0.05, 0.86],
          [0.05, 0.92],
          [0.038, 0.92],
          [0.038, 1.2],
          [0, 1.2],
        ],
        detail.turret,
        {
          paint: bands([
            SAND,
            SAND,
            SAND,
            tones.top,
            tones.ganch,
            tones.ganch,
            tones.ganch,
            tones.side,
            tones.side,
          ]),
        },
      )
    : lathe(
        [
          [0, 0],
          [0.045, 0],
          [0.045, 0.26],
          [0.04, 0.26],
          [0.04, 1.2],
          [0, 1.2],
        ],
        detail.turret,
        { paint: bands([SAND, SAND, SAND, tones.top, tones.side]) },
      );
  const cupola = dome({
    radius: 0.05,
    height: 0.07,
    rows: detail.cupolaRows,
    segments: detail.turret,
    paint: crestOf(),
  });
  for (const side of [-1, 1]) {
    const position: Vec3 = [(side * width) / 2, base, front];
    builder.add(turret, { position });
    builder.add(cupola, { position: [position[0], base + 1.2, front] });
  }
}

const crestOf = (): Paint => (surface) => (surface === "bottom" ? tones.side : tones.top);

// The minaret's profile, from the bottom up, and the colour of each of its rows.
function bandedMinaret(): { profile: Vec2[]; rows: RGB[] } {
  const shaft: Vec2[] = [];
  const [bottom, topY, from, to] = [0.1, 1.18, 0.12, 0.095];
  const marks = [0.1, 0.34, 0.4, 0.66, 0.72, 0.98, 1.04, 1.18];
  for (const y of marks) shaft.push([from + ((to - from) * (y - bottom)) / (topY - bottom), y]);
  const profile: Vec2[] = [
    [0, 0],
    [0.15, 0],
    [0.15, 0.1],
    ...shaft,
    [0.11, 1.18],
    [0.11, 1.21],
    [0.125, 1.21],
    [0.125, 1.24],
    [0.14, 1.24],
    [0.14, 1.29],
    [0.085, 1.29],
    [0.085, 1.42],
    [0.1, 1.42],
    [0.1, 1.45],
    [0, 1.45],
  ];
  // From the bottom cap: the plinth's side and ledge, the shaft in brick and tile bands, the
  // gallery's steps and parapet, the lantern, its cornice, and the top cap.
  const rows: RGB[] = [
    SAND_SHADE,
    SAND_SHADE,
    SAND,
    SAND,
    tones.top,
    SAND,
    tones.side,
    SAND,
    tones.top,
    SAND,
    tones.ganch,
    tones.ganch,
    tones.top,
    tones.ganch,
    tones.side,
    tones.ganch,
    tones.ganch,
    SAND,
    tones.ganch,
    tones.ganch,
    tones.ganch,
  ];

  return { profile, rows };
}

// The still's minaret: the same outline in plain brick, the gallery one step deep.
function plainMinaret(): { profile: Vec2[]; rows: RGB[] } {
  const profile: Vec2[] = [
    [0, 0],
    [0.15, 0],
    [0.15, 0.1],
    [0.12, 0.1],
    [0.095, 1.18],
    [0.14, 1.18],
    [0.14, 1.29],
    [0.085, 1.29],
    [0.085, 1.42],
    [0.1, 1.42],
    [0.1, 1.45],
    [0, 1.45],
  ];
  const rows: RGB[] = [
    SAND_SHADE,
    SAND_SHADE,
    SAND,
    SAND,
    tones.ganch,
    tones.ganch,
    tones.ganch,
    SAND,
    tones.ganch,
    tones.ganch,
    tones.ganch,
  ];

  return { profile, rows };
}

// A minaret behind the hall: a banded, tapering shaft on a plinth, a muqarnas gallery stepping
// out three times, the lantern, and a small cupola.
function minaret(builder: MeshBuilder, detail: Detail) {
  const [mx, mz] = FIRUZA.minaret.at;
  const { profile, rows } = detail.banded ? bandedMinaret() : plainMinaret();
  builder.add(lathe(profile, detail.minaret, { paint: bands(rows) }), {
    position: [mx, 0, mz],
  });
  builder.add(
    dome({
      radius: 0.085,
      height: 0.13,
      rows: detail.cupolaRows,
      segments: detail.minaret,
      paint: crestOf(),
    }),
    {
      position: [mx, 1.45, mz],
    },
  );
  builder.add(rod([mx, 1.56, mz], [mx, 1.66, mz], 0.008, 4, tones.wood));
}

// The street: houses in a line, flat roofs on a thin slab, a door on the street, and a small
// trading dome on one of them.
function street(builder: MeshBuilder, detail: Detail) {
  const { x, halfDepth, houses, domed } = FIRUZA.street;
  houses.forEach(([z, halfWidth, height], index) => {
    const wall = index % 2 === 0 ? SAND : mix(SAND, tones.ganch, 0.45);
    builder.add(box([halfWidth * 2, height, halfDepth * 2], wall), {
      position: [x, height / 2, z],
    });
    builder.add(box([halfWidth * 2 + 0.03, 0.025, halfDepth * 2 + 0.03], tones.ganch), {
      position: [x, height + 0.0125, z],
    });
    if (detail.smallParts) {
      builder.add(box([0.012, 0.13, 0.07], WOOD), {
        position: [x - halfWidth - 0.004, 0.065, z - 0.05],
      });
    }
    if (index === domed) {
      builder.add(
        dome({
          radius: 0.09,
          height: 0.1,
          ribs: detail.houseDome / 2,
          rows: 2,
          paint: (surface, segment) =>
            surface === "bottom" ? tones.side : segment % 2 === 0 ? tones.topLight : tones.top,
        }),
        { position: [x, height + 0.025, z] },
      );
    }
  });
}

// The hauz: a ganch kerb round still water, and two round mulberries.
function garden(builder: MeshBuilder, detail: Detail) {
  const [hx, hz] = FIRUZA.hauz.centre;
  const [sx, sz] = FIRUZA.hauz.size;
  builder.add(
    box([sx, 0.04, sz], (surface) => (surface === "top" ? tones.side : tones.ganch)),
    { position: [hx, 0.02, hz] },
  );
  if (detail.smallParts) {
    builder.add(box([sx - 0.06, 0.012, sz - 0.06], shade(tones.side, -0.15)), {
      position: [hx, 0.046, hz],
    });
  }

  const [around, down] = detail.crown;
  for (const [tx, tz, reach] of FIRUZA.trees) {
    builder.add(cylinder(0.022, 0.1, 5, tones.rock), { position: [tx, 0, tz] });
    builder.add(
      ball(reach, around, down, (surface, segment) =>
        surface === "top" ? tones.sideLight : segment % 2 === 0 ? tones.side : tones.sideShade,
      ),
      { position: [tx, 0.1 + reach * 0.8, tz] },
    );
  }
}

// The windows: a pointed arch of saffron glass in every other face of the drum, round the
// minaret's lantern, and in the houses' walls. They light one by one at night.
function windows(detail: Detail): MovingPart {
  const pane = detail.archedPanes
    ? extrude(pointedArch(0.05, 0.045, 0.03, 1), 0.014, tones.detail)
    : box([0.05, 0.07, 0.014], tones.detail);
  // An arch stands on its sill; a box on its centre.
  const sill = detail.archedPanes ? 0 : 0.035;
  const instances: Transform[] = [];
  const put = (theta: number, distance: number, y: number, centre: Vec2, scale = 1) => {
    instances.push({
      scale,
      rotation: [0, facing(theta), 0],
      position: [
        centre[0] + Math.cos(theta) * distance,
        y + sill * scale,
        centre[1] + Math.sin(theta) * distance,
      ],
    });
  };

  // The drum's: on every other face (every third in the still), under the tile band.
  const drumFlat = FIRUZA.drum.radius * Math.cos(Math.PI / detail.drum);
  for (let face = 0; face < detail.drum; face += detail.drumWindowEvery) {
    const theta = ((face + 0.5) / detail.drum) * Math.PI * 2;
    put(theta, drumFlat + 0.003, 0.6, FIRUZA.hall.centre);
  }
  // The lantern's, a quarter turn apart.
  const lanternFlat = 0.085 * Math.cos(Math.PI / detail.minaret);
  for (let face = 0; detail.allWindows && face < detail.minaret; face += detail.minaret / 4) {
    const theta = ((face + 0.5) / detail.minaret) * Math.PI * 2;
    put(theta, lanternFlat + 0.003, 1.32, FIRUZA.minaret.at, 0.7);
  }
  // The houses': one looking out, one on the street beside the door.
  const { x, houses } = FIRUZA.street;
  for (const [z, halfWidth, height] of houses) {
    if (!detail.allWindows) continue;
    put(0, halfWidth + 0.003, height * 0.45, [x, z]);
    put(Math.PI, halfWidth + 0.003, 0.08, [x, z + 0.06]);
  }

  return {
    name: "windows",
    mesh: pane,
    pivot: [0, 0, 0],
    instances,
    glow: true,
    motion: { kind: "sequence", periodSeconds: 4, effect: "glow" },
  };
}

export function firuzaDome(lod: Lod): { body: Mesh; parts: MovingPart[] } {
  const detail = DETAIL[lod];
  const builder = new MeshBuilder();
  builder.add(
    box(FIRUZA.plinth.size, (surface) => (surface === "top" ? tones.ganch : SAND_SHADE)),
    { position: FIRUZA.plinth.centre },
  );
  if (detail.smallParts) {
    builder.add(box([0.36, 0.03, 0.08], tones.ganch), {
      position: [0, 0.015, FIRUZA.plinth.centre[2] + FIRUZA.plinth.size[2] / 2 + 0.04],
    });
  }
  hall(builder, detail);
  domeAndDrum(builder, detail);
  portal(builder, detail);
  minaret(builder, detail);
  street(builder, detail);
  garden(builder, detail);

  return { body: builder.build(), parts: [windows(detail)] };
}

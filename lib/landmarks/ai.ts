// The AI landmark: the Ulugʻbek observatory grove (it leads into Neuro-Forest). A paved courtyard
// inside a low parapet; the meridian arc of the great sextant rising out of its trench, with wood
// rails and stairs on both sides, into a lapis drum of three arcaded storeys; on the drum, a
// stepped pedestal and an armillary sphere of three wood rings (the horizon, the meridian, and
// the equator tilted for Samarkand's latitude), which grow into a small tree of nodes in three
// layers joined by thin wood rods; round the courtyard, a ring of round lapis trees. A pulse runs
// through the node tree layer by layer every 4 s, like a forward pass. The same tree is
// Neuro-Forest's Oracle Tree.
//
// The island's space: its top is flat at y = 0, the sextant runs along +z (the meridian), and
// everything stays inside ISLAND_INNER_RADIUS of the axis.
import { islandColors } from "@/lib/design-tokens";
import { hexToRgb, mix, type RGB, shade } from "@/lib/landmarks/colour";
import { type Mesh, MeshBuilder } from "@/lib/landmarks/mesh";
import type { Lod, MovingPart } from "@/lib/landmarks/model";
import {
  ball,
  box,
  cylinder,
  extrude,
  lathe,
  type Paint,
  prism,
  polygon,
  ring,
  rod,
  stepped,
} from "@/lib/landmarks/primitives";
import { seededRandom } from "@/lib/landmarks/random";
import { landmarkTones } from "@/lib/landmarks/tones";
import { add, type Vec2, type Vec3 } from "@/lib/landmarks/vec";

const tones = landmarkTones("ai");

// The arcade's openings: lapis in the shade of the niche.
const ARCH = mix(tones.niche, tones.side, 0.35);
const GILT_SHADE = shade(tones.wood, -0.16);
// The nodes are lanterns: a wood a step brighter than the rings.
const NODE = shade(tones.wood, 0.2);
// The lit top of a tree's crown: sage, which stands apart from the teal ground.
export const CROWN_TOP = shade(hexToRgb(islandColors["game-dev"].top), 0.3);

// What each level of detail keeps. The still leaves out the nodes, joins each layer to the one
// below by its nearest rods only, sets the drum's storeys flush (no ledges), and draws every round
// form with fewer sides.
type Detail = {
  readonly drum: number;
  readonly ledges: boolean;
  readonly pedestalTiers: number;
  readonly trunkSides: number;
  readonly ring: number;
  readonly parapet: number;
  readonly crown: readonly [number, number];
  readonly arcSteps: number;
  readonly rodSides: number;
  // The scene joins each node to its two nearest neighbours in the layer below; the still to the
  // nearest only, and leaves the nodes themselves out.
  readonly links: number;
  readonly nodes: boolean;
};

const DETAIL: Record<Lod, Detail> = {
  scene: {
    drum: 16,
    ledges: true,
    pedestalTiers: 3,
    trunkSides: 5,
    ring: 24,
    parapet: 16,
    crown: [7, 5],
    arcSteps: 6,
    rodSides: 4,
    links: 2,
    nodes: true,
  },
  still: {
    drum: 8,
    ledges: false,
    pedestalTiers: 2,
    trunkSides: 3,
    ring: 12,
    parapet: 8,
    crown: [5, 3],
    arcSteps: 3,
    rodSides: 3,
    links: 1,
    nodes: false,
  },
};

// Samarkand's latitude: the equatorial ring leans this far from the vertical.
const LATITUDE = (39.65 * Math.PI) / 180;

export const OBSERVATORY = {
  courtyard: { radius: 0.82, height: 0.035 },
  parapet: { radius: 0.78, width: 0.04, height: 0.06 },
  drum: { radius: 0.44, top: 0.56 },
  // The sextant's arc, a sixth of a circle in the (z, y) plane: level where it starts, at the far
  // end of the trench, and rising ever more steeply into the drum.
  arc: { start: 0.74, radius: 0.4, sweep: Math.PI / 3, halfWidth: 0.06 },
  pedestal: { top: 0.69 },
  armillary: { centre: 0.98, rings: [0.29, 0.27, 0.25] as const },
  trunkTop: 1.25,
  // The node tree's layers from the bottom up: how many nodes, how high, how far from the axis,
  // the angle of the first, and each node's radius.
  layers: [
    { count: 3, y: 1.36, reach: 0.2, phase: Math.PI / 2, size: 0.055 },
    { count: 5, y: 1.62, reach: 0.4, phase: Math.PI / 2 + Math.PI / 5, size: 0.05 },
    { count: 3, y: 1.88, reach: 0.22, phase: Math.PI / 2 + Math.PI / 3, size: 0.055 },
  ] as const,
  trees: { count: 6, reach: 0.97, size: 0.13, phase: 0 },
} as const;

// A pulse runs up the tree one layer after another, all in one 4 s period.
export const PULSE = { periodSeconds: 4, layerDelaySeconds: 0.5 } as const;

// The courtyard's outline: as many sides as the parapet, at the same phase, and a little wider,
// so the parapet lies wholly on it.
export const courtyardOutline = (lod: Lod) =>
  polygon(DETAIL[lod].parapet, OBSERVATORY.courtyard.radius);

// The courtyard: a ganch floor, a low parapet round its edge.
function courtyard(builder: MeshBuilder, detail: Detail, lod: Lod) {
  const { height } = OBSERVATORY.courtyard;
  builder.add(
    prism(courtyardOutline(lod), 0, height, (surface) =>
      surface === "top" ? tones.ganch : shade(tones.ganch, -0.12),
    ),
  );
  const { parapet } = OBSERVATORY;
  builder.add(
    ring(parapet.radius, parapet.width, parapet.height, detail.parapet, (surface) =>
      surface === "top" ? tones.wood : tones.ganch,
    ),
    { position: [0, height + parapet.height / 2, 0] },
  );
}

// A point on the sextant's arc, `share` of the way from its level start to its top.
export function arcPoint(share: number): { z: number; y: number } {
  const { start, radius, sweep } = OBSERVATORY.arc;
  const angle = share * sweep;

  return {
    z: start - radius * Math.sin(angle),
    y: OBSERVATORY.courtyard.height + 0.01 + radius * (1 - Math.cos(angle)),
  };
}

// The sextant: a dark trench floor, the arc as a ganch rib built in courses, wood rails along
// it, and stairs on both sides that climb with it into the drum.
function sextant(builder: MeshBuilder, detail: Detail) {
  const { halfWidth } = OBSERVATORY.arc;
  const floor = OBSERVATORY.courtyard.height;
  const first = arcPoint(0);
  const last = arcPoint(1);
  builder.add(box([halfWidth * 2 + 0.16, 0.008, first.z - last.z], tones.niche), {
    position: [0, floor + 0.004, (first.z + last.z) / 2],
  });

  const steps = detail.arcSteps;
  const points = Array.from({ length: steps + 1 }, (_, step) => arcPoint(step / steps));
  for (let step = 0; step < steps; step += 1) {
    const [near, far] = [points[step], points[step + 1]];
    const depth = near.z - far.z;
    const centreZ = (near.z + far.z) / 2;
    // The rib under the rails, in courses: each up to the arc at its lower end, so the rails
    // ride clear of it.
    const rib = near.y - floor;
    builder.add(
      box([halfWidth * 2, rib, depth], step % 2 === 0 ? tones.ganch : shade(tones.ganch, -0.06)),
      {
        position: [0, floor + rib / 2, centreZ],
      },
    );
    // The stairs on either side, each level with the arc at its middle, just under the rails.
    const stair = (near.y + far.y) / 2 - floor;
    for (const side of [-1, 1]) {
      builder.add(box([0.07, stair, depth], tones.sideLight), {
        position: [side * (halfWidth + 0.04), floor + stair / 2, centreZ],
      });
    }
  }
  // The rails: wood, on the rib's top, a little in from its edges.
  for (const side of [-1, 1]) {
    for (let step = 0; step < steps; step += 1) {
      const [near, far] = [points[step], points[step + 1]];
      const x = side * (halfWidth - 0.014);
      builder.add(
        rod(
          [x, near.y + 0.008, near.z + 0.004],
          [x, far.y + 0.008, far.z - 0.004],
          0.009,
          detail.rodSides,
          tones.wood,
        ),
      );
    }
  }
}

// The scene's drum: each storey set back over a ledge and crowned by a cornice that steps out.
function steppedDrum(floor: number, radius: number, storey: number, top: number, segments: number) {
  const profile: Vec2[] = [
    [0, floor],
    [radius, floor],
    [radius, 0.06],
    [storey, 0.06],
    [storey, 0.21],
    [radius, 0.21],
    [radius, 0.235],
    [storey - 0.01, 0.235],
    [storey - 0.01, 0.38],
    [radius - 0.01, 0.38],
    [radius - 0.01, 0.4],
    [storey - 0.02, 0.4],
    [storey - 0.02, 0.53],
    [radius - 0.02, 0.53],
    [radius - 0.02, top],
    [0, top],
  ];
  // Rows of the profile: 0 the plinth, then for each storey its ledge, its arcade, the
  // cornice's underside and band; 12 the parapet's wood keyline; 13 the roof.
  const arcades = new Set([2, 6, 10]);
  const cornices = new Set([4, 8]);
  const paint: Paint = (surface, segment, row) => {
    if (row < 0) return tones.side;
    if (arcades.has(row)) return segment % 2 === 0 ? ARCH : tones.top;
    if (cornices.has(row)) return tones.ganch;
    if (row === 12) return tones.wood;
    if (row === 13) return tones.side;
    return surface === "bottom" ? tones.sideShade : tones.side;
  };

  return lathe(profile, segments, { paint, phase: Math.PI / segments });
}

// The still's drum: the same storeys and cornices, flush.
function flushDrum(floor: number, radius: number, top: number, segments: number) {
  const marks = [floor, 0.06, 0.21, 0.235, 0.38, 0.4, 0.53, top];
  const profile: Vec2[] = [[0, floor], ...marks.map((y): Vec2 => [radius, y]), [0, top]];
  // Rows: 0 the plinth, 1, 3 and 5 the arcades, 2 and 4 the cornices, 6 the keyline, 7 the roof.
  const paint: Paint = (_surface, segment, row) => {
    if (row === 1 || row === 3 || row === 5) return segment % 2 === 0 ? ARCH : tones.top;
    if (row === 2 || row === 4) return tones.ganch;
    if (row === 6) return tones.wood;

    return tones.side;
  };

  return lathe(profile, segments, { paint, phase: Math.PI / segments });
}

// The drum: a plinth, then three storeys of arcades (lapis piers and dark openings, segment by
// segment) under ganch cornices, and a wood keyline at the parapet.
function drum(builder: MeshBuilder, detail: Detail) {
  const floor = OBSERVATORY.courtyard.height;
  const { radius, top } = OBSERVATORY.drum;
  const storey = radius - 0.02;
  builder.add(
    detail.ledges
      ? steppedDrum(floor, radius, storey, top, detail.drum)
      : flushDrum(floor, storey, top, detail.drum),
  );

  // The pedestal of the armillary: muqarnas-like steps drawing in as they rise.
  const tiers =
    detail.pedestalTiers === 3
      ? [
          { radius: 0.17, height: 0.04 },
          { radius: 0.13, height: 0.045 },
          { radius: 0.09, height: 0.045 },
        ]
      : [
          { radius: 0.16, height: 0.06 },
          { radius: 0.1, height: 0.07 },
        ];
  builder.add(
    stepped(tiers, detail.drum / 2, (surface, _segment, row) =>
      surface === "top" ? tones.wood : row % 4 === 0 ? tones.ganch : tones.top,
    ),
    { position: [0, top, 0] },
  );
}

// The armillary sphere: the horizon ring level, the meridian ring standing in the sextant's
// plane, and the equator leaning for the latitude; a wood post holds it, and its axis rises on
// as the tree's trunk.
function armillary(builder: MeshBuilder, detail: Detail) {
  const { centre, rings } = OBSERVATORY.armillary;
  const [horizon, meridian, equator] = rings;
  const band = (radius: number, colour: RGB) => ring(radius, 0.024, 0.024, detail.ring, colour);
  builder.add(band(horizon, tones.wood), { position: [0, centre, 0] });
  // Stood up about z: the ring turns into the (y, z) plane, the meridian's.
  builder.add(band(meridian, tones.wood), {
    rotation: [0, 0, Math.PI / 2],
    position: [0, centre, 0],
  });
  // Leaned about x (east to west) by the colatitude, as the equator is in Samarkand.
  builder.add(band(equator, GILT_SHADE), {
    rotation: [Math.PI / 2 - LATITUDE, 0, 0],
    position: [0, centre, 0],
  });
  builder.add(
    rod(
      [0, OBSERVATORY.pedestal.top - 0.01, 0],
      [0, OBSERVATORY.trunkTop, 0],
      0.016,
      detail.rodSides,
      tones.wood,
    ),
  );
}

// Where each node of each layer sits.
export function nodePositions(): Vec3[][] {
  return OBSERVATORY.layers.map(({ count, y, reach, phase }) =>
    Array.from({ length: count }, (_, index): Vec3 => {
      const angle = phase + (index / count) * Math.PI * 2;

      return [Math.cos(angle) * reach, y, Math.sin(angle) * reach];
    }),
  );
}

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// The tree's rods: from the trunk's top to the first layer, then from each node to its nearest
// `links` nodes in the layer below.
export function treeLinks(links: number): [Vec3, Vec3][] {
  const layers = nodePositions();
  const trunk: Vec3 = [0, OBSERVATORY.trunkTop, 0];
  const joined: [Vec3, Vec3][] = (layers[0] ?? []).map((node) => [trunk, node]);
  for (let layer = 1; layer < layers.length; layer += 1) {
    const below = layers[layer - 1] ?? [];
    for (const node of layers[layer] ?? []) {
      const nearest = [...below].sort((a, b) => distance(a, node) - distance(b, node));
      for (const other of nearest.slice(0, links)) joined.push([other, node]);
    }
  }

  return joined;
}

function tree(builder: MeshBuilder, detail: Detail) {
  for (const [from, to] of treeLinks(detail.links)) {
    builder.add(rod(from, to, 0.008, detail.rodSides, tones.wood));
  }
}

// The nodes, one moving part per layer, so that the pulse can light them one layer at a time.
function nodeLayers(): MovingPart[] {
  return nodePositions().map((positions, index) => {
    const { size } = OBSERVATORY.layers[index] ?? OBSERVATORY.layers[0];

    return {
      name: `nodes-${index + 1}`,
      mesh: ball(size, 8, 4, (surface) => (surface === "bottom" ? GILT_SHADE : NODE)),
      pivot: [0, 0, 0],
      instances: positions.map((position) => ({ position })),
      glow: true,
      motion: {
        kind: "pulse",
        periodSeconds: PULSE.periodSeconds,
        delaySeconds: index * PULSE.layerDelaySeconds,
      },
    };
  });
}

// The grove: round lapis trees on short trunks in a ring round the courtyard, each a little
// different in size, the same everywhere.
function grove(builder: MeshBuilder, detail: Detail) {
  const { count, reach, size, phase } = OBSERVATORY.trees;
  const random = seededRandom(266);
  const [around, down] = detail.crown;
  // The crowns are painted in the side's deeper lapis, as the Firuza mulberries are: in the
  // top's own colour they would vanish into the ground they stand on.
  const crown: Paint = (surface, segment) =>
    surface === "top" ? CROWN_TOP : segment % 2 === 0 ? tones.side : tones.sideShade;
  for (let index = 0; index < count; index += 1) {
    const angle = phase + (index / count) * Math.PI * 2;
    const grow = 0.85 + random() * 0.25;
    const radius = size * grow;
    const at: Vec3 = [Math.cos(angle) * reach, 0, Math.sin(angle) * reach];
    const trunk = 0.09 * grow;
    builder.add(cylinder(0.022, trunk + 0.02, detail.trunkSides, tones.rock), { position: at });
    builder.add(ball(radius, around, down, crown, random() * Math.PI), {
      position: add(at, [0, trunk + radius * 0.85, 0]),
    });
  }
}

export function observatory(lod: Lod): { body: Mesh; parts: MovingPart[] } {
  const detail = DETAIL[lod];
  const builder = new MeshBuilder();
  courtyard(builder, detail, lod);
  sextant(builder, detail);
  drum(builder, detail);
  armillary(builder, detail);
  tree(builder, detail);
  grove(builder, detail);
  // A wood meridian mark on the parapet's far side, where the sextant points.
  builder.add(
    extrude(
      [
        [-0.02, 0],
        [0.02, 0],
        [0, 0.05],
      ],
      0.02,
      tones.wood,
    ),
    {
      position: [
        0,
        OBSERVATORY.courtyard.height + OBSERVATORY.parapet.height,
        -OBSERVATORY.parapet.radius,
      ],
    },
  );

  return { body: builder.build(), parts: detail.nodes ? nodeLayers() : [] };
}

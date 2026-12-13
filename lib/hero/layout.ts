// The Koshin hero (docs/superpowers/specs/2026-12-11-redesign-design.md, section 3) set out as
// plain data, shared by the 3D scene, the server-drawn still and the names: four landmarks on a
// wood astrolabe ring, the rete. This module imports no Three.js code, so Client Components may
// import it.
import { ISLAND } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";

export type Vec3 = [number, number, number];

// The stage is set out by its shape, not by a width: wider than 4:3, the four stand in a shallow
// arc; 4:3 or taller, in a 2×2 grid.
export type Arrangement = "arc" | "grid";

export const ARRANGEMENT_THRESHOLD = 4 / 3;

// The media query the CSS shows the grid's still and names under. The scene asks the same
// question with `matchMedia(GRID_QUERY)`, or with `arrangementFor(innerWidth, innerHeight)`, so
// the two never disagree.
export const GRID_QUERY = "(max-aspect-ratio: 4/3)";

// Which arrangement a box of `width` by `height` takes. Pass the viewport's size
// (`window.innerWidth`, `window.innerHeight`, which a media query measures too), not the canvas's:
// the stage is the viewport less the header, the names and the button, so it is always wider than
// the viewport, and at a viewport a little under 4:3 (1024 by 768) the canvas alone would choose
// the arc while the CSS already shows the grid. Exactly 4:3 is the grid, as `max-aspect-ratio`
// includes its bound.
export function arrangementFor(width: number, height: number): Arrangement {
  // A box that has no size yet is laid out as the wide one, which is what the server draws
  // first for a desktop.
  if (!(width > 0) || !(height > 0)) return "arc";

  return width * 3 > height * 4 ? "arc" : "grid";
}

export type Slot = {
  readonly id: LandmarkId;
  // 0 to 3, in the order of `landmarkIds`: it staggers the turning and the bobbing.
  readonly index: number;
  // Where the centre of the island's top rests.
  readonly position: Vec3;
  // The row of names the island's name sits in: 0 for every island of the arc; in the grid, 0
  // for the back pair and 1 for the front pair.
  readonly row: number;
};

// A wood ring the islands stand on, flat at `centre`'s height: the plane of the shadow discs
// under its islands.
export type Rete = { readonly centre: Vec3; readonly radius: number };

export type ArrangementLayout = {
  readonly arrangement: Arrangement;
  readonly slots: readonly Slot[];
  // The rings the islands stand on: the arc has one; the grid one per row.
  readonly retes: readonly Rete[];
  // For each slot, in order, the index in `retes` of the ring it stands on.
  readonly standsOn: readonly number[];
};

// The rete lies this far below the tip of an island's root.
export const RETE_DROP = 0.4;

// The arc: the four stand on the near side of a wide rete, so that the outer pair sits a little
// further back than the inner one. The angles (from the front, about the rete's centre) put the
// four root tips at 0.2, 0.4, 0.6 and 0.8 of the frame's width (lib/hero/view.ts), in equal
// columns.
const ARC = { radius: 8, angles: [-0.6526, -0.1872, 0.1872, 0.6526] } as const;

function arcLayout(): ArrangementLayout {
  const near = ARC.radius * Math.cos(ARC.angles[1]);
  const far = ARC.radius * Math.cos(ARC.angles[0]);
  // The middle of the four, front to back, sits on z = 0.
  const shift = (near + far) / 2;

  return {
    arrangement: "arc",
    slots: landmarkIds.map((id, index) => {
      const angle = ARC.angles[index] ?? 0;

      return {
        id,
        index,
        position: [ARC.radius * Math.sin(angle), 0, ARC.radius * Math.cos(angle) - shift],
        row: 0,
      };
    }),
    retes: [{ centre: [0, -ISLAND.depth - RETE_DROP, -shift], radius: ARC.radius }],
    standsOn: [0, 0, 0, 0],
  };
}

// The grid: two rows of two, the back row raised above the front one so that its names fit
// between the rows, each row standing on a rete of its own, a ring through its two islands. One
// rete under all four was measured and dropped: on one plane seen 22° from above, the back row
// clears the front row's tops and names only 15.5 units behind it, where it is drawn at 0.63 of
// the front row's size and its ring is wider than a phone's frame. The back pair stands a little
// wider, so that perspective puts both pairs' root tips in the same two columns, at 0.27 and 0.73
// of the frame's width.
const GRID = { front: { x: 2.21, z: 1.35 }, back: { x: 2.264, y: 4.7, z: -1.35 } } as const;

function gridLayout(): ArrangementLayout {
  const { front, back } = GRID;
  const positions: Vec3[] = [
    [-back.x, back.y, back.z],
    [back.x, back.y, back.z],
    [-front.x, 0, front.z],
    [front.x, 0, front.z],
  ];
  const under = (row: { x: number; z: number }, top: number): Rete => ({
    centre: [0, top - ISLAND.depth - RETE_DROP, row.z],
    radius: row.x,
  });

  return {
    arrangement: "grid",
    slots: landmarkIds.map((id, index) => ({
      id,
      index,
      position: positions[index] ?? [0, 0, 0],
      row: index < 2 ? 0 : 1,
    })),
    retes: [under(back, back.y), under(front, 0)],
    standsOn: [0, 0, 1, 1],
  };
}

export const arrangements: Record<Arrangement, ArrangementLayout> = {
  arc: arcLayout(),
  grid: gridLayout(),
};

// The rete a slot stands on.
export const reteUnder = (arrangement: Arrangement, slot: Slot): Rete => {
  const { retes, standsOn } = arrangements[arrangement];

  return retes[standsOn[slot.index] ?? 0] ?? retes[0];
};

// Where an island's name hangs from: the tip of its root at rest, which a leader line rises to.
export const nameAnchor = (slot: Slot): Vec3 => [
  slot.position[0],
  slot.position[1] - ISLAND.depth,
  slot.position[2],
];

// The names, as shares of the frame's height: a row of names starts this far below the lowest
// root tip of its row, and is this tall.
export const NAME_ROW = { gap: 0.02, height: 0.07 } as const;

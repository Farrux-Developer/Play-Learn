// The hero set out as plain data, shared by the 3D scene, the server-drawn still and the names:
// four landmarks on a wooden ring, the carousel, at rest. This module imports no Three.js code, so
// Client Components may import it. How the ring turns is lib/hero/carousel.ts.
import { ISLAND } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";

export type Vec3 = [number, number, number];

// The stage is set out by its shape, not by a width: wider than 4:3, the carousel is a broad ring
// seen from a little above; 4:3 or taller, a tighter ring seen from higher up, so that the islands
// stay large on a phone.
export type Arrangement = "wide" | "tall";

// The media query the CSS shows the tall still and its names under. The scene asks the same
// question with `matchMedia(TALL_QUERY)`, so the two never disagree.
export const TALL_QUERY = "(max-aspect-ratio: 4/3)";

export type Slot = {
  readonly id: LandmarkId;
  // 0 to 3, in the order of `landmarkIds`: its quarter of the ring, and it staggers the turning
  // and the bobbing.
  readonly index: number;
  // Where the centre of the island's top rests, before the carousel turns.
  readonly position: Vec3;
};

// The wooden ring the islands stand on, flat at `centre`'s height: the plane of the shadow discs
// under its islands.
export type Rete = { readonly centre: Vec3; readonly radius: number };

export type ArrangementLayout = {
  readonly arrangement: Arrangement;
  readonly slots: readonly Slot[];
  readonly rete: Rete;
};

// The rete lies this far below the tip of an island's root.
export const RETE_DROP = 0.4;

// The carousel of each arrangement: how far the islands stand from its middle. The resting angle
// (from the front, toward the right) is the one the still draws: a little off the front, so that no
// island hides the one behind it.
const RADIUS: Record<Arrangement, number> = { wide: 4.7, tall: 2.65 };
export const REST_ANGLE = 0.3;

// Where the ring's turn puts island `index`, about the ring's middle; 0 is the front.
export const angleOf = (index: number, turn = REST_ANGLE) => turn + (index * Math.PI) / 2;

function ringLayout(arrangement: Arrangement): ArrangementLayout {
  const radius = RADIUS[arrangement];

  return {
    arrangement,
    slots: landmarkIds.map((id, index) => {
      const angle = angleOf(index);

      return { id, index, position: [radius * Math.sin(angle), 0, radius * Math.cos(angle)] };
    }),
    rete: { centre: [0, -ISLAND.depth - RETE_DROP, 0], radius },
  };
}

export const arrangements: Record<Arrangement, ArrangementLayout> = {
  wide: ringLayout("wide"),
  tall: ringLayout("tall"),
};

// Where an island's name hangs from: the tip of its root at rest.
export const nameAnchor = (slot: Slot): Vec3 => [
  slot.position[0],
  slot.position[1] - ISLAND.depth,
  slot.position[2],
];

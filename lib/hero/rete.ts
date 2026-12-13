// The rete: the thin gilt ring of an astrolabe that the four islands stand on, with a scale of
// ticks, a faint disc of the girih pattern inside it, and a soft shadow disc under each island.
// It replaces the glowing paths. As plain data, like the landmarks.
import { type Arrangement, arrangements, reteUnder, type Vec3 } from "@/lib/hero/layout";
import { shade } from "@/lib/landmarks/colour";
import {
  mergeMeshes,
  type Mesh,
  MeshBuilder,
  placeMesh,
  triangleCount,
} from "@/lib/landmarks/mesh";
import { palette, sky } from "@/lib/design-tokens";
import { box, polygon, ring } from "@/lib/landmarks/primitives";
import { ISLAND } from "@/lib/landmarks/strata";
import { GILT } from "@/lib/landmarks/tones";

export const RETE = {
  // The band, and the thinner inner ring beside it.
  band: { width: 0.1, height: 0.04 },
  inner: { gap: 0.22, width: 0.035, height: 0.03 },
  // The degree scale on the band: a tick every 10°, a longer one every 30°.
  ticks: 36,
  segments: 96,
  // The girih disc fills the ring to this share of its radius, and is this opaque: a faint
  // pattern, not a floor.
  disc: 0.94,
  discSegments: 48,
  discOpacity: 0.08,
  // The pattern's cells: about a dozen across any rete. Between its lines the disc keeps this
  // share of its opacity, and it fades out from this share of its radius to its rim.
  discCells: 12,
  discFloor: 0.3,
  discFade: 0.82,
  // A shadow disc's radius, as a share of an island's corner radius, and how dark its middle is;
  // it fades to nothing at its edge.
  shadow: 1.25,
  shadowOpacity: 0.32,
} as const;

// The ring with its scale, centred on the origin: the scene places it at the arrangement's rete
// and turns it once per RETE_TURN_SECONDS.
export function reteMesh(radius: number): Mesh {
  const { band, inner, ticks, segments } = RETE;
  const tickColour = shade(GILT, -0.18);
  const scale = Array.from({ length: ticks }, (_, index) => {
    // The ring's own angle runs from +x toward +z; a turn of -angle about y carries +x there.
    const angle = (index / ticks) * Math.PI * 2;
    const reach = index % 3 === 0 ? 0.2 : 0.11;

    return placeMesh(box([reach, band.height, 0.018], tickColour), [
      { position: [radius + band.width / 2 + reach / 2, 0, 0] },
      { rotation: [0, -angle, 0] },
    ]);
  });

  return mergeMeshes([
    ring(radius, band.width, band.height, segments, GILT),
    ring(radius - inner.gap, inner.width, inner.height, segments, shade(GILT, -0.1)),
    ...scale,
  ]);
}

// The girih disc, centred on the origin and lying in its plane, facing up: one flat polygon of
// RETE.discSegments triangles inside a ring of `radius`. The scene fills it with the pattern at
// RETE.discOpacity; the still draws its outline, which is these corners.
export function girihDisc(radius: number): Mesh {
  const builder = new MeshBuilder();
  const centre: Vec3 = [0, 0, 0];
  const rim = polygon(RETE.discSegments, radius * RETE.disc).map(([x, z]): Vec3 => [x, 0, z]);
  rim.forEach((point, index) => {
    builder.facing(centre, point, rim[(index + 1) % rim.length] ?? point, [0, 1, 0], GILT);
  });

  return builder.build();
}

// The shadows' ink: the night sky's deepest blue at night, the dark neutral by day. The scene's
// shadow material and the still's gradient both take it.
export const SHADOW_INK = { night: sky.night.top, day: palette.secondary } as const;

export type ShadowDisc = {
  readonly id: string;
  // On the plane of the rete the island stands on, straight under the island's axis.
  readonly centre: Vec3;
  readonly radius: number;
  // At the middle; it fades to nothing at the edge (a radial gradient, never a blur).
  readonly opacity: number;
};

// The soft shadow disc under each island, in the order of the slots: on the plane of the rete it
// stands on, so the still's ellipses and the scene's instanced quads lie in the same places.
export function shadowDiscs(arrangement: Arrangement): ShadowDisc[] {
  return arrangements[arrangement].slots.map((slot) => {
    const rete = reteUnder(arrangement, slot);

    return {
      id: slot.id,
      centre: [slot.position[0], rete.centre[1], slot.position[2]],
      radius: ISLAND.radius * RETE.shadow,
      opacity: RETE.shadowOpacity,
    };
  });
}

// What the hero's shared pieces cost the scene: each rete and its girih disc (two draw calls a
// rete, as each turns about its own centre), and the shadow discs (one instanced quad).
export function sharedSceneCost(arrangement: Arrangement) {
  const { retes, slots } = arrangements[arrangement];

  return {
    triangles:
      retes.reduce(
        (sum, rete) =>
          sum + triangleCount(reteMesh(rete.radius)) + triangleCount(girihDisc(rete.radius)),
        0,
      ) +
      slots.length * 2,
    drawCalls: retes.length * 2 + 1,
  };
}

// The shared pieces as the still draws them: for each rete the band and the inner ring (an
// ellipse each), the scale (one path) and the girih disc; and a shadow ellipse under each island.
export const stillSharedFaces = (arrangement: Arrangement) =>
  arrangements[arrangement].retes.length * (2 + 1 + 1) + arrangements[arrangement].slots.length;

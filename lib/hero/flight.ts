// The flight to an island, and back: where the camera goes, and how the other islands give way.
import { type CameraPose, restingPose } from "@/lib/hero/camera";
import { RING, type Vec3 } from "@/lib/hero/layout";

// How long the camera takes to reach an island, in seconds.
export const FLIGHT_SECONDS = 1.1;

export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));

  return clamped < 0.5 ? 4 * clamped ** 3 : 1 - (-2 * clamped + 2) ** 3 / 2;
}

function mix(from: Vec3, to: Vec3, amount: number): Vec3 {
  return [
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  ];
}

// Where the camera ends: just in front of the island in the front slot, looking at what stands on
// it.
const arrival: CameraPose = {
  position: [0, RING.y + 1.6 * RING.scale, RING.radius + 3.1 * RING.scale],
  target: [0, RING.y + 0.95 * RING.scale, RING.radius],
};

// The camera `progress` of the way (0 to 1) from rest to the island in front.
export function flightPose(progress: number, aspect: number): CameraPose {
  const eased = easeInOutCubic(progress);
  const rest = restingPose(aspect);

  return {
    position: mix(rest.position, arrival.position, eased),
    target: mix(rest.target, arrival.target, eased),
  };
}

export type Recede = {
  // How much further from the centre the islands that were not chosen stand.
  spread: number;
  scale: number;
  opacity: number;
};

// How the islands that were not chosen give way, `progress` of the way through the flight: they
// move out, shrink and fade.
export function recede(progress: number): Recede {
  const eased = easeInOutCubic(progress);

  return { spread: 1 + 0.9 * eased, scale: 1 - 0.4 * eased, opacity: 1 - eased };
}

// How strongly the scene takes the direction's colour, `progress` of the way through the flight.
export function tintAt(progress: number): number {
  return easeInOutCubic((progress - 0.2) / 0.8);
}

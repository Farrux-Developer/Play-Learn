// The home page's carousel as plain numbers: the four islands stand a quarter turn apart on one
// ring, which turns by itself. A visitor may turn it by hand, slow it by resting on an island, and
// choose an island: the ring brings it to the front and stops, the island comes forward and grows,
// and the others step back. No React and no Three.js, so Node tests it; the scene steps it once a
// frame, and the names follow the same places.

import { angleOf, type Arrangement, arrangements, REST_ANGLE, type Vec3 } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { frameCamera, type HeroCamera, NAME_GAP, projectPoint } from "@/lib/hero/view";
import { ISLAND } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";

// One turn of the carousel by itself, in seconds: slow enough to read a name on its way past.
export const SPIN_SECONDS = 70;
const SPIN_RATE = (2 * Math.PI) / SPIN_SECONDS;
// Under a mouse it turns this much of its speed: easy to press, and still turning.
const SLOWED = 0.35;

// How quickly the ring changes speed (a time constant, in seconds), and how stiffly a chosen island is
// drawn to the front: a critically damped spring, which starts and ends softly and never overshoots
// from rest.
const RATE_EASE = 0.9;
const BRING = 3.2;
const SHARE_EASE = 0.34;
// A throw of the ring by hand never turns it faster than this, in radians per second.
const THROW_LIMIT = 2.5;

// How the chosen island stands: at this share of the ring's radius in front of its middle, this
// much higher and this much larger. The others shrink and step back by as much of the radius.
const CHOSEN: Record<Arrangement, { reach: number; rise: number; scale: number }> = {
  wide: { reach: 0.42, rise: -0.1, scale: 1.55 },
  tall: { reach: 0.5, rise: 0.1, scale: 1.45 },
};
const OTHERS: Record<Arrangement, { back: number; scale: number }> = {
  wide: { back: 0.42, scale: 0.62 },
  tall: { back: 0.75, scale: 0.55 },
};

export type CarouselInput = {
  // The island the visitor has chosen.
  chosen: LandmarkId | null;
  // An island to bring to the front without choosing it: a name that has the keyboard's focus.
  shown: LandmarkId | null;
  // Nothing turns: a finger holds the ring, or it was paused.
  isHeld: boolean;
  // It turns more slowly: a mouse rests on an island or on its name.
  isSlowed: boolean;
};

export type Carousel = {
  // The ring's turn, in radians, and its speed.
  angle: number;
  rate: number;
  // Per island, 0 to 1: how far it has come forward as the chosen one.
  readonly shares: number[];
  // 0 to 1: how far the others have stepped back.
  away: number;
};

export const restCarousel = (): Carousel => ({
  angle: REST_ANGLE,
  rate: 0,
  shares: landmarkIds.map(() => 0),
  away: 0,
});

const FULL = 2 * Math.PI;

// The same angle between -π and π.
const wrap = (angle: number) => angle - FULL * Math.round(angle / FULL);

const ease = (from: number, to: number, seconds: number, constant: number) =>
  to + (from - to) * Math.exp(-seconds / constant);

// How far the ring still has to turn, the short way, to bring an island to the front.
export const turnLeft = (carousel: Carousel, id: LandmarkId) =>
  wrap(-angleOf(landmarkIds.indexOf(id), carousel.angle));

// Moves the carousel on by one frame, in place.
export function stepCarousel(carousel: Carousel, deltaSeconds: number, input: CarouselInput) {
  const delta = Math.min(Math.max(deltaSeconds, 0), MAX_FRAME_SECONDS);
  const front = input.chosen ?? input.shown;
  if (front !== null) {
    carousel.rate += (BRING * turnLeft(carousel, front) - 2 * carousel.rate) * BRING * delta;
    carousel.angle += carousel.rate * delta;
  } else {
    const rate = input.isHeld ? 0 : input.isSlowed ? SPIN_RATE * SLOWED : SPIN_RATE;
    carousel.rate = ease(carousel.rate, rate, delta, RATE_EASE);
    carousel.angle += carousel.rate * delta;
  }
  for (const [index, id] of landmarkIds.entries()) {
    const target = input.chosen === id ? 1 : 0;
    carousel.shares[index] = ease(carousel.shares[index], target, delta, SHARE_EASE);
  }
  carousel.away = ease(carousel.away, input.chosen === null ? 0 : 1, delta, SHARE_EASE);
}

// Turns the ring by hand, by a drag of `dx` across a stage `width` wide: the front of the ring
// follows the finger. `seconds` is how long the move took, for the speed it is let go with.
export function dragCarousel(carousel: Carousel, dx: number, width: number, seconds: number) {
  if (!(width > 0)) return;
  const turn = (dx / width) * Math.PI * 1.1;
  carousel.angle += turn;
  if (seconds > 0) {
    carousel.rate = Math.max(-THROW_LIMIT, Math.min(THROW_LIMIT, turn / seconds));
  }
}

export type CarouselPlace = { position: Vec3; scale: number };

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

// Where island `index` stands now, and how large.
export function placeAt(
  arrangement: Arrangement,
  carousel: Carousel,
  index: number,
): CarouselPlace {
  const { radius } = arrangements[arrangement].rete;
  const angle = angleOf(index, carousel.angle);
  const share = carousel.shares[index];
  // The chosen island does not step back with the others.
  const away = carousel.away * (1 - share);
  const others = OTHERS[arrangement];
  const chosen = CHOSEN[arrangement];

  return {
    position: [
      lerp(radius * Math.sin(angle), 0, share),
      lerp(0, chosen.rise, share),
      lerp(radius * (Math.cos(angle) - others.back * away), radius * chosen.reach, share),
    ],
    scale: lerp(lerp(1, others.scale, away), chosen.scale, share),
  };
}

// A name's place in its arrangement's frame, in shares of the frame, and how far its island is
// from the camera, for the order the names are laid over each other in.
export type MovingName = { x: number; top: number; depth: number };

export function namePlaceAt(
  arrangement: Arrangement,
  carousel: Carousel,
  index: number,
  camera: HeroCamera = frameCamera(arrangement),
): MovingName {
  const { position, scale } = placeAt(arrangement, carousel, index);
  const [x, y, z] = position;
  const tip = projectPoint(camera, [x, y - ISLAND.depth * scale, z]);

  return { x: tip.x, top: tip.y + NAME_GAP, depth: tip.depth };
}

// The island under a point of the frame (in shares of it; `aspect` is the frame's width over its
// height), the nearest first; none on empty ground. Each island is taken as a disc round its
// middle, a little wider than its top.
export function islandAt(
  arrangement: Arrangement,
  carousel: Carousel,
  point: { x: number; y: number },
  aspect: number,
): LandmarkId | null {
  const camera = frameCamera(arrangement);
  let found: LandmarkId | null = null;
  let nearest = Infinity;
  for (const [index, id] of landmarkIds.entries()) {
    const { position, scale } = placeAt(arrangement, carousel, index);
    const [x, y, z] = position;
    const middle = projectPoint(camera, [x, y + 0.15 * scale, z]);
    const edge = projectPoint(camera, [x + ISLAND.radius * 1.25 * scale, y + 0.15 * scale, z]);
    const reach = Math.abs(edge.x - middle.x) * aspect;
    const away = Math.hypot((point.x - middle.x) * aspect, point.y - middle.y);
    if (away <= reach && middle.depth < nearest) {
      found = id;
      nearest = middle.depth;
    }
  }

  return found;
}

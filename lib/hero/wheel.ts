// The home page's wheel of the four worlds as plain numbers, after the tour's carousel
// (lib/hero/carousel.ts): the four islands stand a quarter turn apart on one wheel, which turns by itself. A visitor may
// turn it by hand, slow it by resting on an island, and choose one: the wheel brings it to the
// front and stops, the island comes forward and grows, and the others step back. No React and no
// Three.js, so Node tests it; the scene steps it once a frame.

import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";

// One turn by itself, in seconds: slow enough to read the islands on their way past.
const SPIN_SECONDS = 40;
const SPIN_RATE = (2 * Math.PI) / SPIN_SECONDS;
// Under a resting pointer it turns at this share of its speed: easy to press, still turning.
const SLOWED = 0.3;
// How quickly the speed changes (a time constant, in seconds), how stiffly a chosen island is
// drawn to the front (a critically damped spring: soft at both ends, no overshoot from rest), and
// how quickly the chosen island comes forward.
const RATE_EASE = 0.8;
const BRING = 3.4;
const SHARE_EASE = 0.32;
// A throw by hand never turns the wheel faster than this, in radians per second.
const THROW_LIMIT = 3;
// The longest frame the wheel moves by, so that a tab coming back does not jump it.
const MAX_FRAME = 0.1;

export const WHEEL = {
  // The wheel's radius, in the scene's units (an island is about 3.5 wide): the wide ring's.
  radius: 4.7,
  // The chosen island: how far in front of the wheel's middle, how high and how large.
  chosen: { reach: 1.25, rise: 3.1, scale: 1.45 },
  // The others, while one is chosen: how far they step back and how small they get.
  others: { back: 2.4, scale: 0.62 },
} as const;

export type CarouselInput = {
  chosen: LandmarkId | null;
  // Nothing turns by itself: a finger holds the wheel.
  isHeld: boolean;
  // A pointer rests on an island.
  isSlowed: boolean;
};

export type Carousel = {
  // The wheel's turn, in radians, and its speed.
  angle: number;
  rate: number;
  // Per island, 0 to 1: how far it has come forward as the chosen one.
  readonly shares: number[];
  // 0 to 1: how far the others have stepped back.
  away: number;
};

export const restCarousel = (): Carousel => ({
  angle: 0,
  rate: SPIN_RATE,
  shares: landmarkIds.map(() => 0),
  away: 0,
});

const FULL = 2 * Math.PI;
const wrap = (angle: number) => angle - FULL * Math.round(angle / FULL);
const ease = (from: number, to: number, seconds: number, constant: number) =>
  to + (from - to) * Math.exp(-seconds / constant);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

// The angle of island `index` about the wheel's axis, 0 at the front.
const angleOf = (index: number, angle: number) => angle + (index * FULL) / landmarkIds.length;

// How far the wheel still has to turn, the short way, to bring an island to the front.
export const turnLeft = (carousel: Carousel, id: LandmarkId) =>
  wrap(-angleOf(landmarkIds.indexOf(id), carousel.angle));

// Moves the carousel on by one frame, in place.
export function stepCarousel(carousel: Carousel, deltaSeconds: number, input: CarouselInput) {
  const delta = Math.min(Math.max(deltaSeconds, 0), MAX_FRAME);
  if (input.chosen !== null) {
    carousel.rate += (BRING * turnLeft(carousel, input.chosen) - 2 * carousel.rate) * BRING * delta;
  } else {
    const rate = input.isHeld ? 0 : input.isSlowed ? SPIN_RATE * SLOWED : SPIN_RATE;
    carousel.rate = ease(carousel.rate, rate, delta, RATE_EASE);
  }
  carousel.angle += carousel.rate * delta;
  for (const [index, id] of landmarkIds.entries()) {
    carousel.shares[index] = ease(
      carousel.shares[index] ?? 0,
      input.chosen === id ? 1 : 0,
      delta,
      SHARE_EASE,
    );
  }
  carousel.away = ease(carousel.away, input.chosen === null ? 0 : 1, delta, SHARE_EASE);
}

// Turns the wheel by hand: a drag of `dx` across a stage `width` wide turns it about half a turn
// per width. `seconds` is how long the move took, for the speed it is let go with.
export function dragCarousel(carousel: Carousel, dx: number, width: number, seconds: number) {
  if (!(width > 0)) return;
  const turn = (dx / width) * Math.PI;
  carousel.angle += turn;
  if (seconds > 0) {
    carousel.rate = Math.max(-THROW_LIMIT, Math.min(THROW_LIMIT, turn / seconds));
  }
}

export type CarouselPlace = { position: [number, number, number]; scale: number };

// Where island `index` stands now, and how large.
export function placeAt(carousel: Carousel, index: number): CarouselPlace {
  const { radius, chosen, others } = WHEEL;
  const angle = angleOf(index, carousel.angle);
  const share = carousel.shares[index] ?? 0;
  // The chosen island does not step back with the others.
  const away = carousel.away * (1 - share);

  return {
    position: [
      lerp(radius * Math.sin(angle), 0, share),
      lerp(0, chosen.rise, share),
      lerp(radius * Math.cos(angle) - others.back * away, radius + chosen.reach, share),
    ],
    scale: lerp(lerp(1, others.scale, away), chosen.scale, share),
  };
}

// The island nearest the front of the wheel: the one a live region names while it turns.
export function frontOf(carousel: Carousel): LandmarkId {
  let best = 0;
  let nearest = Number.POSITIVE_INFINITY;
  for (const index of landmarkIds.keys()) {
    const off = Math.abs(wrap(angleOf(index, carousel.angle)));
    if (off < nearest) {
      nearest = off;
      best = index;
    }
  }

  return landmarkIds[best] ?? "web";
}

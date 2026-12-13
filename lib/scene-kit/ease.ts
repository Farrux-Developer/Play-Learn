// The site's one motion curve, the astrolabe: `cubic-bezier(0.2, 0, 0, 1)`, which app/globals.css
// names `--ease-astrolabe`. Measured, with no bounce and no overshoot (docs/superpowers/specs/
// 2026-12-11-redesign-design.md, section 2, "Motion"). The 3D scenes ease their cameras with the
// same curve as the page eases its buttons, so the two move alike.

// The curve's control points: (0, 0), (X1, Y1), (X2, Y2), (1, 1).
const X1 = 0.2;
const Y1 = 0;
const X2 = 0;
const Y2 = 1;

// One coordinate of a cubic Bézier from 0 to 1 at parameter `s`.
const bezier = (one: number, two: number, s: number) =>
  3 * (1 - s) * (1 - s) * s * one + 3 * (1 - s) * s * s * two + s * s * s;

// Halvings of the parameter: 2⁻²⁴ is finer than a frame of any camera flight.
const STEPS = 24;

// How far along a move is, from 0 to 1, when `t` of its time (0 to 1) has passed. Exact at both
// ends, and never outside them. The curve's x grows all the way (its slope has no real root), so
// halving the parameter finds the one point where x is `t`.
export function astrolabe(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let low = 0;
  let high = 1;
  for (let step = 0; step < STEPS; step += 1) {
    const middle = (low + high) / 2;
    if (bezier(X1, X2, middle) < t) low = middle;
    else high = middle;
  }

  return bezier(Y1, Y2, (low + high) / 2);
}

// A camera's flight (to a station, into an island): 1.1 s on the astrolabe curve.
export const FLIGHT_SECONDS = 1.1;

// One step of the camera from a key (Q, E, + and -, 0) or a quarter turn settling: short, so the
// view answers at once, and still eased.
export const STEP_SECONDS = 0.3;

// A success's circle of the camera round the target, once: slow enough to look at.
export const CIRCLE_SECONDS = 5;

// What fills the sky around Code Quest's course: the stars of the night, and the clouds of the day
// that the course floats above. The camera looks down at the course, so the sky is a whole sphere
// round the camera, not a hemisphere: stars on all of it, clouds in a sea below the horizon. Both
// are placed once by arithmetic, so that they are the same on every run.
import type { Cloud, Star } from "@/lib/hero/sky";

// How far from the camera the sky sits: beyond the farthest platform, inside the camera's far plane.
export const DOME_RADIUS = 60;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const GOLDEN_RATIO = (Math.sqrt(5) - 1) / 2;
const STARS = 500;
const CLOUDS = 16;

// The part after the point: a cheap, even scatter for the little differences between the stars.
const fraction = (value: number) => value - Math.floor(value);

// The Fibonacci sphere: `count` points spread evenly over the whole of it.
function onDome(index: number, count: number): [number, number, number] {
  const y = 1 - (2 * (index + 0.5)) / count;
  const ring = Math.sqrt(1 - y * y);
  const angle = index * GOLDEN_ANGLE;

  return [
    DOME_RADIUS * ring * Math.cos(angle),
    DOME_RADIUS * y,
    DOME_RADIUS * ring * Math.sin(angle),
  ];
}

export const domeStars: readonly Star[] = Array.from({ length: STARS }, (_, index) => ({
  position: onDome(index, STARS),
  size: 1,
  brightness: 0.4 + 0.6 * fraction(index * GOLDEN_RATIO),
}));

// Two rings of puffs, 8 each, the second turned half a puff against the first and lower, below the
// horizon between 16 and 40 degrees.
export const domeClouds: readonly Cloud[] = Array.from({ length: CLOUDS }, (_, index) => {
  const ring = index % 2;
  const azimuth = ((Math.floor(index / 2) + ring * 0.5) / (CLOUDS / 2)) * 2 * Math.PI;
  const elevation =
    ((ring === 0 ? -16 : -34) - 6 * fraction(index * GOLDEN_RATIO)) * (Math.PI / 180);
  const width = 26 + 8 * fraction(index * 0.37);

  return {
    position: [
      DOME_RADIUS * Math.cos(elevation) * Math.cos(azimuth),
      DOME_RADIUS * Math.sin(elevation),
      DOME_RADIUS * Math.cos(elevation) * Math.sin(azimuth),
    ],
    width,
    height: width * 0.32,
    opacity: index % 3 === 1 ? 0.55 : 0.75,
  };
});

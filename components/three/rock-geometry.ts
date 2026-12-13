// The worlds' rocks: a low-poly floating rock built from code, a flat top over a cliff and a point
// that tapers away below, shaped by a seed so that the same rock is built on every visit. The
// level's diorama and the world's map stand their islands on it.
import { BufferGeometry, Vector3 } from "three";
import { mulberry32 } from "@/lib/random";

const ROCK_SIDES = 7;
const ROCK_RADIUS = 1.15;

// The rock's faces, three corners each: the flat top, the cliff under its edge, and the point
// that tapers away below.
function rockFaces(seed: number) {
  const random = mulberry32(seed);
  const jitter = (spread: number) => 1 + (random() - 0.5) * spread;
  const ring = (radius: number, y: number, turn: number, spread: number) =>
    Array.from({ length: ROCK_SIDES }, (_, side) => {
      const angle = ((side + turn) / ROCK_SIDES) * Math.PI * 2;
      const reach = radius * jitter(spread);

      return new Vector3(Math.cos(angle) * reach, y, Math.sin(angle) * reach);
    });

  const rim = ring(ROCK_RADIUS, 0, 0, 0.18);
  const lip = rim.map((corner) => new Vector3(corner.x * 0.93, -0.26, corner.z * 0.93));
  const waist = ring(ROCK_RADIUS * 0.55, -0.85, 0.5, 0.35);
  const tip = new Vector3((random() - 0.5) * 0.3, -1.55, (random() - 0.5) * 0.3);
  const top = new Vector3(0, 0, 0);

  // Neighbour on the ring, wrapping around.
  const at = (points: Vector3[], side: number) => points[side % ROCK_SIDES] ?? top;

  const corners: Vector3[] = [];
  for (let side = 0; side < ROCK_SIDES; side += 1) {
    const [rimHere, rimNext] = [at(rim, side), at(rim, side + 1)];
    const [lipHere, lipNext] = [at(lip, side), at(lip, side + 1)];
    const [waistHere, waistNext] = [at(waist, side), at(waist, side + 1)];

    // Corners run counter-clockwise as seen from outside, so each face looks outward: the cap,
    // the cliff, then the underside down to the tip.
    corners.push(top, rimNext, rimHere);
    corners.push(rimHere, rimNext, lipHere, rimNext, lipNext, lipHere);
    corners.push(lipHere, lipNext, waistHere, lipNext, waistNext, waistHere);
    corners.push(waistHere, waistNext, tip);
  }

  return corners;
}

export function createRockGeometry(seed: number): BufferGeometry {
  const geometry = new BufferGeometry().setFromPoints(rockFaces(seed));
  geometry.computeVertexNormals();

  return geometry;
}

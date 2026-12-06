// The rocks the carousel's four objects float on, built from code.
import { BufferAttribute, BufferGeometry, Color, Vector3 } from "three";
import type { DirectionId } from "@/lib/content";
import { neutrals } from "@/lib/design-tokens";
import { islandLayouts } from "@/lib/hero/layout";

// One colored piece of an island, in the island's own space.
type IslandPart = { geometry: BufferGeometry; color: Color };

const ROCK_SIDES = 7;
const ROCK_RADIUS = 1.15;

// A small seeded generator (mulberry32): the server and the browser must build the same rock.
function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The rock's faces, three corners each: the flat top, the cliff under its edge, and the point
// that tapers away below.
function rockFaces(seed: number) {
  const random = seededRandom(seed);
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

  const cap: Vector3[] = [];
  const cliff: Vector3[] = [];
  const under: Vector3[] = [];
  for (let side = 0; side < ROCK_SIDES; side += 1) {
    const [rimHere, rimNext] = [at(rim, side), at(rim, side + 1)];
    const [lipHere, lipNext] = [at(lip, side), at(lip, side + 1)];
    const [waistHere, waistNext] = [at(waist, side), at(waist, side + 1)];

    // Corners run counter-clockwise as seen from outside, so each face looks outward.
    cap.push(top, rimNext, rimHere);
    cliff.push(rimHere, rimNext, lipHere, rimNext, lipNext, lipHere);
    under.push(lipHere, lipNext, waistHere, lipNext, waistNext, waistHere);
    under.push(waistHere, waistNext, tip);
  }

  return { cap, cliff, under };
}

function fromCorners(corners: readonly Vector3[]) {
  const geometry = new BufferGeometry().setFromPoints([...corners]);
  geometry.computeVertexNormals();

  return geometry;
}

export function createRockGeometry(seed: number): BufferGeometry {
  const { cap, cliff, under } = rockFaces(seed);

  return fromCorners([...cap, ...cliff, ...under]);
}

function mix(from: string, to: string, amount: number) {
  return new Color(from).lerp(new Color(to), amount);
}

function createIslandParts(id: DirectionId): IslandPart[] {
  const { color, seed } = islandLayouts[id];
  const { background } = neutrals;
  const { cap, cliff, under } = rockFaces(seed);

  return [
    { geometry: fromCorners(under), color: mix(color, background, 0.72) },
    { geometry: fromCorners(cliff), color: mix(color, background, 0.5) },
    { geometry: fromCorners(cap), color: mix(color, background, 0.22) },
  ];
}

// The rock an island's object stands on, in one geometry with a color per vertex: one draw call.
export function createIslandGeometry(id: DirectionId): BufferGeometry {
  const parts = createIslandParts(id);
  const total = parts.reduce(
    (sum, { geometry }) => sum + geometry.getAttribute("position").count,
    0,
  );
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);

  let vertex = 0;
  for (const { geometry, color } of parts) {
    const position = geometry.getAttribute("position");
    for (let index = 0; index < position.count; index += 1) {
      positions.set([position.getX(index), position.getY(index), position.getZ(index)], vertex * 3);
      color.toArray(colors, vertex * 3);
      vertex += 1;
    }
    geometry.dispose();
  }

  const merged = new BufferGeometry();
  merged.setAttribute("position", new BufferAttribute(positions, 3));
  merged.setAttribute("color", new BufferAttribute(colors, 3));
  merged.computeVertexNormals();

  return merged;
}

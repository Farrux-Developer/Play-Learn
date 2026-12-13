// The island every landmark stands on, cut away like a block lifted out of the ground: an
// octagonal top (the khatam's 45° grid), a tiled slab, then courses of masonry that step inward
// as they go down, brick in the island's side colour over stone in its rock colour, and a small
// hanging root of rock. One shape for all four; the colours and the root's stones differ.
import { mix, type RGB, shade } from "@/lib/landmarks/colour";
import type { Mesh } from "@/lib/landmarks/mesh";
import type { Lod } from "@/lib/landmarks/model";
import { loft, polygon, ringAt, type Surface } from "@/lib/landmarks/primitives";
import { seededRandom } from "@/lib/landmarks/random";
import type { LandmarkTones } from "@/lib/landmarks/tones";
import type { Vec3 } from "@/lib/landmarks/vec";

export const ISLAND = {
  // Corner radius of the octagonal top, which is flat at y = 0.
  radius: 1.25,
  sides: 8,
  // The tiled slab under the top's edge, then the courses.
  slab: 0.12,
  course: 0.16,
  courses: 5,
  // Each course is this much narrower than the one above it, as a share of the radius.
  inset: 0.075,
  // The tip of the hanging root, below the top.
  depth: 1.5,
  // The room a landmark may take above the top.
  height: 2.2,
} as const;

// A flat side of the octagon faces each axis.
const PHASE = Math.PI / ISLAND.sides;

// What a landmark may cover: the octagon's inscribed circle, so nothing overhangs the edge.
export const ISLAND_INNER_RADIUS = ISLAND.radius * Math.cos(Math.PI / ISLAND.sides);

// Bricks per side of a course. The still keeps them: the strata are what the island is.
const BRICKS: Record<Lod, number> = { scene: 2, still: 2 };

const ROOT = { upper: 0.5, lower: 0.3, lowerY: -1.24 } as const;

// The colour of course `course` (0 the top one): brick above, stone below, and the two between.
function courseColour(tones: LandmarkTones, course: number): RGB {
  const share = course / (ISLAND.courses - 1);

  return share < 0.3 ? tones.side : share < 0.6 ? mix(tones.side, tones.rock, 0.5) : tones.rock;
}

export function islandBase(tones: LandmarkTones, options: { lod: Lod; seed: number }): Mesh {
  const perSide = BRICKS[options.lod];
  const outline = polygon(ISLAND.sides, ISLAND.radius, PHASE, perSide);
  const random = seededRandom(options.seed);
  const jitter = (spread: number) => 1 + (random() - 0.5) * spread;

  // The root: two jittered rings of rock and a tip a little off the axis.
  const lowerRoot = outline.map(([x, z]): Vec3 => {
    const reach = ROOT.lower * jitter(0.5);

    return [x * reach, ROOT.lowerY + (random() - 0.5) * 0.08, z * reach];
  });
  const topOfCourses = -ISLAND.slab - ISLAND.course * ISLAND.courses;
  const upperRoot = outline.map(([x, z]): Vec3 => {
    const reach = ROOT.upper * jitter(0.16);

    return [x * reach, topOfCourses, z * reach];
  });
  const tip: Vec3 = [(random() - 0.5) * 0.14, -ISLAND.depth, (random() - 0.5) * 0.14];

  // The courses from the bottom one up: a band, then the ledge out to the one above.
  const courses: Vec3[][] = [];
  for (let course = ISLAND.courses - 1; course >= 0; course -= 1) {
    const factor = 1 - ISLAND.inset * (course + 0.6);
    const bottom = -ISLAND.slab - ISLAND.course * (course + 1);
    courses.push(ringAt(outline, bottom, factor), ringAt(outline, bottom + ISLAND.course, factor));
  }
  const rings = [
    lowerRoot,
    upperRoot,
    ...courses,
    ringAt(outline, -ISLAND.slab),
    ringAt(outline, 0),
  ];

  // Rows of the loft: -1 the root's tip, 0 the root, 1 the ledge over it, then for each course
  // from the bottom a band and a ledge, then the slab and the top.
  const slabRow = rings.length - 2;
  const paint = (surface: Surface, segment: number, row: number): RGB => {
    if (row === rings.length - 1) return tones.top;
    if (row === slabRow) return tones.topShade;
    if (row <= 0) return segment % 2 === 0 ? tones.rock : tones.rockShade;
    if (surface === "bottom") {
      // A ledge: in the shade of the course above it.
      return row >= slabRow - 3 ? tones.sideShade : tones.rockShade;
    }
    const course = ISLAND.courses - 1 - Math.floor((row - 2) / 2);
    const base = courseColour(tones, course);
    // Running bond: neighbouring bricks, and the same brick in the next course, alternate.
    return (segment + course) % 2 === 0 ? base : shade(base, 0.08);
  };

  return loft(rings, paint, { bottom: tip, top: [0, 0, 0] });
}

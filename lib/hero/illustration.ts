// The hero drawn flat, on the server: the four landmarks (their still level of detail), the wood
// rete under them, its girih disc and the soft shadow discs, seen through the hero's camera at rest
// (lib/hero/view.ts) in both arrangements, the wide ring and the tall one. Every face has the night's
// colour and the day's, shaded as the scene shades it at t = 0 (heroShade), so the canvas fades in
// over the picture without a jump in either theme. It imports no Three.js code.
//
// Each arrangement is drawn in its own frame (frameAspect), STILL_HEIGHT units tall: shown whole
// and centred in the stage ("xMidYMid meet"), it lies exactly where the scene's camera
// (heroCamera) puts the islands, and where the names (namePlaces) expect them.
import { palette } from "@/lib/design-tokens";
import { type Arrangement, arrangements, type Rete, type Slot } from "@/lib/hero/layout";
import { slotTransform } from "@/lib/hero/motion";
import { RETE, type ShadowDisc, shadowDiscs } from "@/lib/hero/rete";
import {
  frameAspect,
  frameCamera,
  type HeroCamera,
  heroEye,
  heroShade,
  projectPoint,
} from "@/lib/hero/view";
import { buildLandmark } from "@/lib/landmarks";
import { type RGB, rgbToHex, shade } from "@/lib/landmarks/colour";
import { type Face, visibleFaces } from "@/lib/landmarks/faces";
import { type Mesh, placeMesh } from "@/lib/landmarks/mesh";
import { copiesOf, copyTransforms, glowAt, shownAt } from "@/lib/landmarks/model";
import { polygon } from "@/lib/landmarks/primitives";
import { GILT, isLamp, type LandmarkId } from "@/lib/landmarks/tones";
import { add, applyTransform, dot, normalize, sub, type Vec3 } from "@/lib/landmarks/vec";

// The frame's height in the picture's units; its width follows the arrangement's shape.
export const STILL_HEIGHT = 600;

// A shape with its night colour (`fill`) and its day colour (`day`), as #rrggbb. The page shows
// one of them by its theme, with no script.
type StillPaint = { readonly d: string; readonly fill: string; readonly day: string };

type StillIsland = {
  readonly id: LandmarkId;
  // Painted in order: nearer faces cover farther ones. Neighbouring faces of one colour in both
  // themes share a path.
  readonly paths: readonly StillPaint[];
  // How many faces those paths hold.
  readonly faces: number;
};

type StillShadow = {
  readonly id: LandmarkId;
  // Turns a circle of radius 1 at the origin into the disc as the camera sees it, as SVG's
  // `matrix(a b c d e f)` takes it. Fill it with a radial gradient (SHADOW_STOPS) in SHADOW_INK
  // (lib/hero/rete.ts).
  readonly matrix: readonly [number, number, number, number, number, number];
};

type StillRete = {
  // The faint girih disc inside the ring: its rim, filled with STILL_DISC.
  readonly disc: string;
  // The soft shadow under each island that stands on this rete, in the order of the slots.
  readonly shadows: readonly StillShadow[];
  // The wood band and the thinner ring inside it (each a ring with a hole: the path's two loops
  // wind opposite ways, so the default fill rule leaves the hole), and the scale of ticks.
  readonly band: StillPaint;
  readonly inner: StillPaint;
  readonly scale: StillPaint;
  // The islands standing on it, far to near.
  readonly islands: readonly StillIsland[];
};

export type StillArrangement = {
  readonly arrangement: Arrangement;
  // The picture's viewBox is `0 0 width height`: the arrangement's frame.
  readonly width: number;
  readonly height: number;
  // Paint its disc, shadows, band, inner ring and scale, then its islands.
  readonly rete: StillRete;
  // Every face drawn: the islands' faces, and the rete's disc, band, inner ring, scale and a
  // shadow per island. The design document holds it to 1,200 (HERO_BUDGET.stillFaces).
  readonly faces: number;
};

export type Illustration = Record<Arrangement, StillArrangement>;

// The girih disc as the still fills it: the wood of the scene's pattern, at the strength of its
// ground between the lines (the lines themselves come with the scene).
export const STILL_DISC = {
  color: palette.wood,
  opacity: RETE.discOpacity * RETE.discFloor,
} as const;

// The shadow's fall-off, (1 - r²)² as the scene's shader has it, as gradient stops: the offset
// along the radius and the opacity there.
export const SHADOW_STOPS: readonly { offset: number; opacity: number }[] = [
  0, 0.2, 0.4, 0.6, 0.8, 1,
].map((offset) => ({
  offset,
  opacity: round((1 - offset * offset) ** 2 * RETE.shadowOpacity, 1000),
}));

function round(value: number, steps = 10) {
  const rounded = Math.round(value * steps) / steps;

  // No "-0" in the markup.
  return rounded === 0 ? 0 : rounded;
}

type Projector = {
  readonly camera: HeroCamera;
  readonly eye: Vec3;
  readonly forward: Vec3;
  readonly width: number;
  readonly height: number;
};

function projectorFor(arrangement: Arrangement): Projector {
  const camera = frameCamera(arrangement);

  return {
    camera,
    eye: heroEye(arrangement),
    forward: normalize(sub(camera.target, camera.position)),
    width: STILL_HEIGHT * frameAspect(arrangement),
    height: STILL_HEIGHT,
  };
}

type Point = { readonly x: number; readonly y: number };

// A point of the scene in the picture's units, unrounded.
function toPicture(projector: Projector, point: Vec3): Point {
  const { x, y } = projectPoint(projector.camera, point);

  return { x: x * projector.width, y: y * projector.height };
}

// A number as short as SVG reads it: tenths at most, no leading zero ("-.5").
const short = (value: number) => String(value).replace(/^(-?)0\./, "$1.");

// Numbers in a row, each one parted from the one before only where SVG needs it: not before a
// minus sign, nor before a point when the one before already has a point ("1.5.5" is 1.5, .5).
function numberRun(values: readonly number[]): string {
  let run = "";
  let previous = "";
  for (const value of values) {
    const text = short(value);
    const joins =
      previous === "" || text.startsWith("-") || (text.startsWith(".") && previous.includes("."));
    run += joins ? text : ` ${text}`;
    previous = text;
  }

  return run;
}

// One closed loop in the picture's units, rounded to tenths, written compactly: the first corner
// absolute, the rest relative to the one before (`l`, repeated implicitly), then closed. Every
// step is taken between rounded corners, so the rounding never adds up along a loop.
function loopPath(points: readonly Point[]): string {
  const corners = points.map(({ x, y }) => [round(x), round(y)] as const);
  if (corners.length === 0) return "";
  const steps = corners.slice(1).flatMap(([x, y], index) => {
    const [px, py] = corners[index];

    return [round(x - px), round(y - py)];
  });

  return `M${numberRun(corners[0])}${steps.length > 0 ? `l${numberRun(steps)}` : ""}z`;
}

const hex = (rgb: RGB) => rgbToHex(rgb);

// The colours the scene gives a face of `color` facing `normal` at t = 0, by night and by day: a
// lantern by its glow (0 for every lantern at rest, as the scene starts unlit), a lamp of the body
// always lit, as the scene's `lamp` mark lights it.
function paintOf(color: RGB, normal: Vec3, glow: number | undefined) {
  const lit = glow ?? (isLamp(color) ? 1 : undefined);

  return {
    fill: hex(heroShade(color, normal, 0, lit)),
    day: hex(heroShade(color, normal, 1, lit)),
  };
}

// ---------------------------------------------------------------------------------------------
// The islands.

// What the still draws of a landmark: its body and every shown copy of its moving parts, placed
// in its slot at rest; each with the glow the scene gives it then.
type Piece = { readonly mesh: Mesh; readonly glow?: number };

function piecesOf(slot: Slot): Piece[] {
  const model = buildLandmark(slot.id, "still");
  const place = slotTransform(slot, 0);
  const pieces: Piece[] = [{ mesh: placeMesh(model.body, [place]) }];
  for (const part of model.parts) {
    copiesOf(part).forEach((_, copy) => {
      if (!shownAt(part, copy, 0)) return;
      const mesh = placeMesh(part.mesh, [...copyTransforms(part, copy, 0), place]);
      pieces.push(part.glow ? { mesh, glow: glowAt(part, copy, 0) } : { mesh });
    });
  }

  return pieces;
}

// A face ready to be ordered and painted.
type Drawn = {
  readonly face: Face;
  readonly points: readonly Vec3[];
  // Its corners in the picture, loop by loop, and the convex hull of all of them.
  readonly loops: readonly (readonly Point[])[];
  readonly hull: readonly Point[];
  readonly box: { left: number; right: number; top: number; bottom: number };
  // How far in front of the camera its middle lies.
  readonly depth: number;
  // Its colours by night and by day.
  readonly fill: string;
  readonly day: string;
};

// The convex hull of points in the plane, counter-clockwise (Andrew's monotone chain).
function convexHull(points: readonly Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length < 3) return sorted;
  const turn = (o: Point, a: Point, b: Point) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: readonly Point[]) => {
    const chain: Point[] = [];
    for (const point of list) {
      while (chain.length >= 2) {
        if (turn(chain[chain.length - 2], chain[chain.length - 1], point) > 0) break;
        chain.pop();
      }
      chain.push(point);
    }
    chain.pop();

    return chain;
  };

  return [...half(sorted), ...half([...sorted].reverse())];
}

// Overlap closer than this (in the picture's units) is two shapes touching along an edge.
const TOUCH = 0.05;

// Whether two convex shapes overlap by more than a touch: no axis of either separates them.
function hullsOverlap(a: readonly Point[], b: readonly Point[]): boolean {
  if (a.length < 3 || b.length < 3) return false;
  for (const hull of [a, b]) {
    for (let index = 0; index < hull.length; index += 1) {
      const from = hull[index];
      const to = hull[(index + 1) % hull.length];
      const [nx, ny] = [to.y - from.y, from.x - to.x];
      const size = Math.hypot(nx, ny);
      if (size < 1e-9) continue;
      const span = (points: readonly Point[]) => {
        const values = points.map(({ x, y }) => (x * nx + y * ny) / size);

        return [Math.min(...values), Math.max(...values)] as const;
      };
      const [aMin, aMax] = span(a);
      const [bMin, bMax] = span(b);
      if (Math.min(aMax, bMax) - Math.max(aMin, bMin) <= TOUCH) return false;
    }
  }

  return true;
}

// A corner on a plane is on it to within this.
const ON_PLANE = 1e-6;

// Whether every corner of `points` lies on the side of `face`'s plane that `side` names: 1 the
// side the camera is on, -1 the other.
function allOnSide(face: Face, points: readonly Vec3[], side: 1 | -1) {
  const origin = face.loops[0][0];

  return points.every((point) => side * dot(face.normal, sub(point, origin)) >= -ON_PLANE);
}

// Whether `first` may be painted before `second` without hiding any of it: `second` lies wholly
// on the camera's side of `first`'s plane, or `first` wholly behind `second`'s.
const mayPrecede = (first: Drawn, second: Drawn) =>
  allOnSide(first.face, second.points, 1) || allOnSide(second.face, first.points, -1);

// The painter's order of an island's faces, after Newell: two faces that overlap in the picture
// are ordered by their planes where the planes decide it, and by depth where they do not (faces
// that cross); the rest go far to near. Every pair the planes order is kept, so a top is painted
// before what stands on it and a trench's walls before the top round it.
function paintersOrder(drawn: readonly Drawn[]): Drawn[] {
  const after = drawn.map((): number[] => []);
  const waiting = drawn.map(() => 0);
  const before = (from: number, to: number) => {
    after[from].push(to);
    waiting[to] += 1;
  };
  for (let one = 0; one < drawn.length; one += 1) {
    for (let other = one + 1; other < drawn.length; other += 1) {
      const [a, b] = [drawn[one], drawn[other]];
      const apart =
        a.box.right <= b.box.left + TOUCH ||
        b.box.right <= a.box.left + TOUCH ||
        a.box.bottom <= b.box.top + TOUCH ||
        b.box.bottom <= a.box.top + TOUCH;
      if (apart || !hullsOverlap(a.hull, b.hull)) continue;
      const [aFirst, bFirst] = [mayPrecede(a, b), mayPrecede(b, a)];
      if (aFirst && bFirst) continue;
      if (aFirst) before(one, other);
      else if (bFirst) before(other, one);
      else if (a.depth >= b.depth) before(one, other);
      else before(other, one);
    }
  }

  // Kahn's order. Of the faces ready, one of the colours just painted comes first, so that they
  // share a path (the order of faces that do not overlap changes nothing in the picture); then
  // the farthest. A cycle (faces that cross each other) is broken at its farthest face.
  const order: Drawn[] = [];
  const done = drawn.map(() => false);
  const farther = (index: number, than: number) =>
    than < 0 || drawn[index].depth > drawn[than].depth;
  while (order.length < drawn.length) {
    const last = order.at(-1);
    let same = -1;
    let pick = -1;
    let forced = -1;
    drawn.forEach((face, index) => {
      if (done[index]) return;
      if (waiting[index] > 0) {
        if (farther(index, forced)) forced = index;
        return;
      }
      if (farther(index, pick)) pick = index;
      if (last?.fill === face.fill && last.day === face.day && farther(index, same)) same = index;
    });
    const next = same >= 0 ? same : pick >= 0 ? pick : forced;
    if (next < 0) break;
    done[next] = true;
    order.push(drawn[next]);
    for (const to of after[next]) waiting[to] -= 1;
  }

  return order;
}

function drawnFace(projector: Projector, face: Face, glow: number | undefined): Drawn {
  const points = face.loops.flat();
  const loops = face.loops.map((loop) => loop.map((point) => toPicture(projector, point)));
  const flat = loops.flat();
  const middle = points.reduce<Vec3>((sum, point) => add(sum, point), [0, 0, 0]);
  const centre: Vec3 = [
    middle[0] / points.length,
    middle[1] / points.length,
    middle[2] / points.length,
  ];

  return {
    face,
    points,
    loops,
    hull: convexHull(flat),
    box: {
      left: Math.min(...flat.map(({ x }) => x)),
      right: Math.max(...flat.map(({ x }) => x)),
      top: Math.min(...flat.map(({ y }) => y)),
      bottom: Math.max(...flat.map(({ y }) => y)),
    },
    depth: dot(sub(centre, projector.eye), projector.forward),
    ...paintOf(face.color, face.normal, glow),
  };
}

// Consecutive shapes of one colour in both themes become one path, which keeps the markup small.
function joinPaths(paints: readonly StillPaint[]): StillPaint[] {
  const joined: { d: string; fill: string; day: string }[] = [];
  for (const { d, fill, day } of paints) {
    const last = joined.at(-1);
    if (last?.fill === fill && last.day === day) last.d += d;
    else joined.push({ d, fill, day });
  }

  return joined;
}

function drawnIsland(projector: Projector, slot: Slot) {
  const drawn = piecesOf(slot).flatMap(({ mesh, glow }) =>
    visibleFaces(mesh, projector.eye).map((face) => drawnFace(projector, face, glow)),
  );
  const paints = paintersOrder(drawn).map(({ loops, fill, day }) => ({
    d: loops.map(loopPath).join(""),
    fill,
    day,
  }));

  return { island: { id: slot.id, paths: joinPaths(paints), faces: drawn.length }, drawn };
}

function stillIsland(projector: Projector, slot: Slot): StillIsland {
  return drawnIsland(projector, slot).island;
}

// One landmark drawn alone, as the hero's wide arrangement sees it, cut to its own box: the
// picture that the hall's cards and its shared island show before their scenes start, and all they
// show without WebGL 2 or under reduced motion. `viewBox` is the box round its faces, in the
// hero's units, with a margin.
export type LandmarkStill = StillIsland & {
  readonly viewBox: readonly [number, number, number, number];
};

const STILL_MARGIN = 4;

function landmarkStill(projector: Projector, slot: Slot): LandmarkStill {
  const { island, drawn } = drawnIsland(projector, slot);
  const left = Math.min(...drawn.map(({ box }) => box.left)) - STILL_MARGIN;
  const top = Math.min(...drawn.map(({ box }) => box.top)) - STILL_MARGIN;
  const right = Math.max(...drawn.map(({ box }) => box.right)) + STILL_MARGIN;
  const bottom = Math.max(...drawn.map(({ box }) => box.bottom)) + STILL_MARGIN;

  return {
    ...island,
    viewBox: [round(left), round(top), round(right - left), round(bottom - top)],
  };
}

export function buildLandmarkStills(): Record<LandmarkId, LandmarkStill> {
  const projector = projectorFor("wide");
  const still = (id: LandmarkId) => {
    const slot = arrangements.wide.slots.find((candidate) => candidate.id === id);
    if (!slot) throw new Error(`No slot for the landmark ${id}`);

    return landmarkStill(projector, slot);
  };

  return {
    web: still("web"),
    ai: still("ai"),
    backend: still("backend"),
    "game-dev": still("game-dev"),
  };
}

// ---------------------------------------------------------------------------------------------
// The rete, its girih disc and the shadows.

const UP: Vec3 = [0, 1, 0];

const wood = (color: RGB) => paintOf(color, UP, undefined);

// A ring round `centre` at `y` above it, as a loop of the scene's own corners.
function ringLoop(projector: Projector, centre: Vec3, radius: number, y: number, segments: number) {
  return polygon(segments, radius).map(([x, z]) => toPicture(projector, add(centre, [x, y, z])));
}

// A flat ring with a hole, as the camera sees it: the outer edge along its foot, where its outer
// side meets the plane below, and the inner edge along its top, so that the thin side the camera
// sees on the near half is part of it.
function annulus(
  projector: Projector,
  centre: Vec3,
  radius: number,
  width: number,
  height: number,
) {
  const outer = ringLoop(projector, centre, radius + width / 2, -height / 2, RETE.segments);
  const inner = ringLoop(projector, centre, radius - width / 2, height / 2, RETE.segments);

  // The hole wound the other way round.
  return loopPath(outer) + loopPath([...inner].reverse());
}

// The degree scale: the top of each tick, one path.
function scaleOf(projector: Projector, rete: Rete): string {
  const { band, ticks } = RETE;

  return Array.from({ length: ticks }, (_, index) => {
    const angle = (index / ticks) * Math.PI * 2;
    const reach = index % 3 === 0 ? 0.2 : 0.11;
    const along = rete.radius + band.width / 2 + reach / 2;
    const corners: Vec3[] = [
      [-reach / 2, band.height / 2, -0.009],
      [reach / 2, band.height / 2, -0.009],
      [reach / 2, band.height / 2, 0.009],
      [-reach / 2, band.height / 2, 0.009],
    ];

    return loopPath(
      corners.map((corner) =>
        toPicture(
          projector,
          add(
            rete.centre,
            applyTransform(applyTransform(corner, { position: [along, 0, 0] }), {
              rotation: [0, -angle, 0],
            }),
          ),
        ),
      ),
    );
  }).join("");
}

// The ellipse a shadow disc makes, from where the ends of two of its diameters land: their
// middles are its centre, their halves its two conjugate radii. The disc is small beside its
// distance, so the ellipse and the scene's quad agree to a fraction of a pixel.
function shadowMatrix(projector: Projector, disc: ShadowDisc): StillShadow["matrix"] {
  const east = toPicture(projector, add(disc.centre, [disc.radius, 0, 0]));
  const south = toPicture(projector, add(disc.centre, [0, 0, disc.radius]));
  const west = toPicture(projector, add(disc.centre, [-disc.radius, 0, 0]));
  const north = toPicture(projector, add(disc.centre, [0, 0, -disc.radius]));
  // Half the span across, each way: the near side of a disc is drawn a little larger than its
  // far side, and the average of the two is the ellipse's own size.
  const [a, b] = [(east.x - west.x) / 2, (east.y - west.y) / 2];
  const [c, d] = [(south.x - north.x) / 2, (south.y - north.y) / 2];
  const [e, f] = [
    (east.x + west.x + south.x + north.x) / 4,
    (east.y + west.y + south.y + north.y) / 4,
  ];

  return [round(a, 100), round(b, 100), round(c, 100), round(d, 100), round(e), round(f)];
}

function stillRete(projector: Projector, arrangement: Arrangement): StillRete {
  const { slots, rete } = arrangements[arrangement];
  const discs = shadowDiscs(arrangement);
  const distance = (slot: Slot) => Math.hypot(...sub(slot.position, projector.eye));
  const { band, inner } = RETE;

  return {
    disc: loopPath(ringLoop(projector, rete.centre, rete.radius * RETE.disc, 0, RETE.discSegments)),
    shadows: slots.map((slot) => ({
      id: slot.id,
      matrix: shadowMatrix(projector, discs[slot.index]),
    })),
    band: {
      d: annulus(projector, rete.centre, rete.radius, band.width, band.height),
      ...wood(GILT),
    },
    inner: {
      d: annulus(projector, rete.centre, rete.radius - inner.gap, inner.width, inner.height),
      ...wood(shade(GILT, -0.1)),
    },
    scale: { d: scaleOf(projector, rete), ...wood(shade(GILT, -0.18)) },
    islands: [...slots]
      .sort((one, other) => distance(other) - distance(one))
      .map((slot) => stillIsland(projector, slot)),
  };
}

// The faces of the shared pieces of one rete: its disc, band, inner ring and scale.
const SHARED_FACES = 4;

function buildStill(arrangement: Arrangement): StillArrangement {
  const projector = projectorFor(arrangement);
  const rete = stillRete(projector, arrangement);

  return {
    arrangement,
    width: projector.width,
    height: projector.height,
    rete,
    faces:
      SHARED_FACES +
      rete.shadows.length +
      rete.islands.reduce((total, island) => total + island.faces, 0),
  };
}

// Both arrangements. A server component caches this at build time (`use cache`): it changes only
// with a new build.
export function buildIllustration(): Illustration {
  return { wide: buildStill("wide"), tall: buildStill("tall") };
}

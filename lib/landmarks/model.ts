// A landmark as the scene and the still need it: one merged body that never moves, and the named
// parts that do (the wheel, the node tree's layers, the crates, the windows), each with the rule
// of its motion as data. The scene turns each part into one draw call; the still draws the
// parts at rest.
import type { RGB } from "@/lib/landmarks/colour";
import { colorAt, type Mesh, MeshBuilder, placeMesh, triangleCount } from "@/lib/landmarks/mesh";
import { isGilt, isLamp, type LandmarkId } from "@/lib/landmarks/tones";
import { add, lerp, sub, type Transform, type Vec3 } from "@/lib/landmarks/vec";

// "scene" is the full model; "still" drops the smallest parts for the server-drawn picture.
export type Lod = "scene" | "still";

export type PartMotion =
  // Turns about an axis through the part's pivot, once per `turnSeconds`; with `steps`, in that
  // many beats per turn, moving early in each beat and resting the rest of it (one bucket per
  // beat of the game loop).
  | {
      readonly kind: "spin";
      readonly axis: "x" | "y" | "z";
      readonly turnSeconds: number;
      readonly steps?: number;
    }
  // Copies ride along a path (in the island's space, from the pivot), evenly spaced, from its
  // first point to its last in `loopSeconds`, then start again; a closed path joins its ends.
  | {
      readonly kind: "travel";
      readonly path: readonly Vec3[];
      readonly loopSeconds: number;
      readonly closed?: boolean;
    }
  // Glows in a pulse once per period, after a delay: one layer of the node tree after another.
  | { readonly kind: "pulse"; readonly periodSeconds: number; readonly delaySeconds: number }
  // Copies come on one by one through the period, then all go off together: windows lit one by
  // one, rows of a sprite woven one by one.
  | { readonly kind: "sequence"; readonly periodSeconds: number; readonly effect: "glow" | "show" }
  // Hops from the pivot to `to` and back, an arc of `height` each way.
  | {
      readonly kind: "hop";
      readonly to: Vec3;
      readonly hopSeconds: number;
      readonly height: number;
    };

export type MovingPart = {
  // Unique within its landmark: "wheel", "nodes-1", "crates", "windows".
  readonly name: string;
  // In the part's own space; its origin sits at the pivot.
  readonly mesh: Mesh;
  // Where the part's origin sits on the island (the island's space: the top is y = 0).
  readonly pivot: Vec3;
  // Copies of the mesh drawn in one instanced call, each placed from the pivot. One copy when
  // absent.
  readonly instances?: readonly Transform[];
  // A lantern: lit from inside (emissive, not tone mapped), its glow following its motion. Glow
  // comes only from these and from lamps (LAMP in lib/landmarks/tones.ts), which never go out.
  readonly glow?: boolean;
  readonly motion: PartMotion;
};

export type LandmarkModel = {
  readonly id: LandmarkId;
  readonly lod: Lod;
  // Everything that does not move, the island's cut-away base included, in one mesh.
  readonly body: Mesh;
  readonly parts: readonly MovingPart[];
};

const fraction = (value: number) => value - Math.floor(value);

const IDENTITY: Transform = {};

// One copy at the pivot, shared, so that asking for a part's copies never allocates.
const SINGLE: readonly Transform[] = [IDENTITY];

export const copiesOf = (part: MovingPart) => part.instances ?? SINGLE;

// The share of each beat a stepped spin spends moving.
const STEP_SHARE = 0.4;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

// The angle a spinning part has turned at `seconds`, in radians.
export function spinAngle(motion: Extract<PartMotion, { kind: "spin" }>, seconds: number): number {
  const turns = seconds / motion.turnSeconds;
  if (!motion.steps) return turns * Math.PI * 2;
  const beats = turns * motion.steps;
  const whole = Math.floor(beats);
  const moving = Math.min(1, (beats - whole) / STEP_SHARE);

  return ((whole + smoothstep(moving)) / motion.steps) * Math.PI * 2;
}

// A polyline measured once, a closed one with its first point again at the end, so that following
// it frame by frame allocates nothing.
export type MeasuredPath = {
  readonly points: readonly Vec3[];
  // The length of each segment, the one ending at points[index] at `index`.
  readonly spans: readonly number[];
  readonly total: number;
};

export function measurePath(points: readonly Vec3[], closed = false): MeasuredPath {
  const ring = closed && points[0] ? [...points, points[0]] : points;
  const spans = ring.map((point, index) =>
    index === 0 ? 0 : Math.hypot(...sub(point, ring[index - 1] ?? point)),
  );

  return { points: ring, spans, total: spans.reduce((sum, span) => sum + span, 0) };
}

// A point on a path and which way the path runs there, written in place.
export type PathPoint = { x: number; y: number; z: number; heading: number };

// Writes into `out` the point a share `t` (0 to 1) of the way along `path`, and its heading.
export function pointAlong(path: MeasuredPath, t: number, out: PathPoint): PathPoint {
  const { points, spans, total } = path;
  let left = Math.min(1, Math.max(0, t)) * total;
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1] ?? [0, 0, 0];
    const to = points[index] ?? from;
    const span = spans[index] ?? 0;
    if (left <= span || index === points.length - 1) {
      const share = span === 0 ? 0 : Math.min(1, left / span);
      out.x = from[0] + (to[0] - from[0]) * share;
      out.y = from[1] + (to[1] - from[1]) * share;
      out.z = from[2] + (to[2] - from[2]) * share;
      out.heading = Math.atan2(to[0] - from[0], to[2] - from[2]);

      return out;
    }
    left -= span;
  }
  const [x, y, z] = points[0] ?? [0, 0, 0];
  out.x = x;
  out.y = y;
  out.z = z;
  out.heading = 0;

  return out;
}

// The point a share `t` (0 to 1) of the way along a polyline, and which way the path runs there.
export function alongPath(points: readonly Vec3[], t: number): { at: Vec3; heading: number } {
  const { x, y, z, heading } = pointAlong(measurePath(points), t, { x: 0, y: 0, z: 0, heading: 0 });

  return { at: [x, y, z], heading };
}

// Where a copy of a travelling part is along its path at `seconds`: a share of the path, the
// copies evenly spaced.
export const travelShare = (
  motion: Extract<PartMotion, { kind: "travel" }>,
  copy: number,
  count: number,
  seconds: number,
) => fraction(seconds / motion.loopSeconds + copy / count);

// Where a hopping part is in its hop, written in place: the share of the way from the pivot to
// `to` (0 to 1), and how high it is.
export type HopPoint = { share: number; lift: number };

export function hopAt(
  motion: Extract<PartMotion, { kind: "hop" }>,
  seconds: number,
  out: HopPoint,
): HopPoint {
  const phase = fraction(seconds / (motion.hopSeconds * 2)) * 2;
  // Out to `to` in the first hop, back in the second.
  const t = smoothstep(phase < 1 ? phase : phase - 1);
  out.share = phase < 1 ? t : 1 - t;
  out.lift = Math.sin(t * Math.PI) * motion.height;

  return out;
}

// Where a part's copy is at `seconds`: the transforms to apply in order, the copy's own first and
// the pivot last.
export function copyTransforms(part: MovingPart, copy: number, seconds: number): Transform[] {
  const own = copiesOf(part)[copy] ?? IDENTITY;
  const pivot: Transform = { position: part.pivot };
  const { motion } = part;
  switch (motion.kind) {
    case "spin": {
      const angle = spinAngle(motion, seconds);
      const rotation: Vec3 =
        motion.axis === "x" ? [angle, 0, 0] : motion.axis === "y" ? [0, angle, 0] : [0, 0, angle];

      return [own, { rotation }, pivot];
    }
    case "travel": {
      const share = travelShare(motion, copy, copiesOf(part).length, seconds);
      const at = pointAlong(measurePath(motion.path, motion.closed), share, {
        x: 0,
        y: 0,
        z: 0,
        heading: 0,
      });

      return [own, { rotation: [0, at.heading, 0], position: [at.x, at.y, at.z] }, pivot];
    }
    case "hop": {
      const { share, lift } = hopAt(motion, seconds, { share: 0, lift: 0 });
      const offset = add(lerp([0, 0, 0], motion.to, share), [0, lift, 0]);

      return [own, { position: offset }, pivot];
    }
    case "pulse":
    case "sequence":
      return [own, pivot];
  }
}

// How brightly a lantern part's copy glows at `seconds`, 0 to 1; 0 for a part that is not one.
export function glowAt(part: MovingPart, copy: number, seconds: number): number {
  if (!part.glow) return 0;
  const { motion } = part;
  if (motion.kind === "pulse") {
    const phase = fraction((seconds - motion.delaySeconds) / motion.periodSeconds);

    // A swell and a fade a quarter of the period long; dark for the rest of it.
    return phase < 0.25 ? Math.sin((phase / 0.25) * Math.PI) ** 2 : 0;
  }
  if (motion.kind === "sequence" && motion.effect === "glow") {
    return sequenceOn(part, copy, seconds) ? 1 : 0;
  }

  return 1;
}

// How many of a sequenced part's copies are on at `seconds`, the first ones: one step per copy and
// one with all of them on, then the loop starts dark again. All of them for any other part.
export function sequenceCount(part: MovingPart, seconds: number): number {
  const count = copiesOf(part).length;
  if (part.motion.kind !== "sequence") return count;

  return Math.min(count, Math.floor(fraction(seconds / part.motion.periodSeconds) * (count + 1)));
}

const sequenceOn = (part: MovingPart, copy: number, seconds: number) =>
  sequenceCount(part, seconds) > copy;

// Whether a copy is drawn at `seconds`: rows of a sprite appear one by one; the rest always are.
export function shownAt(part: MovingPart, copy: number, seconds: number): boolean {
  return part.motion.kind === "sequence" && part.motion.effect === "show"
    ? sequenceOn(part, copy, seconds)
    : true;
}

// The landmark as one mesh at `seconds`: its body and every part's shown copies where they are
// then. The still is this at 0.
export function meshAt(model: LandmarkModel, seconds: number): Mesh {
  const builder = new MeshBuilder().add(model.body);
  for (const part of model.parts) {
    copiesOf(part).forEach((_, copy) => {
      if (shownAt(part, copy, seconds)) {
        builder.add(placeMesh(part.mesh, copyTransforms(part, copy, seconds)));
      }
    });
  }

  return builder.build();
}

// Triangles the scene draws for this landmark: the body, and every copy of every part.
export const modelTriangles = (model: LandmarkModel) =>
  triangleCount(model.body) +
  model.parts.reduce((sum, part) => sum + triangleCount(part.mesh) * copiesOf(part).length, 0);

// Draw calls the scene makes for this landmark, as the design document counts them: the merged
// body, then one per moving part (its copies are instanced).
export const modelDrawCalls = (model: LandmarkModel) => 1 + model.parts.length;

// 1 for each corner of a face whose colour passes `test`, 0 for the rest, in the order of the
// mesh's corners: a vertex attribute.
function faceMask(mesh: Mesh, test: (colour: RGB) => boolean): number[] {
  const mask: number[] = [];
  for (let face = 0; face < triangleCount(mesh); face += 1) {
    const marked = test(colorAt(mesh, face)) ? 1 : 0;
    mask.push(marked, marked, marked);
  }

  return mask;
}

// Which corners of a mesh are wood trim. The scene passes it as a vertex attribute that a
// brightness uniform multiplies, so the trim of the island under the pointer brightens and nothing
// else does.
export const trimMask = (mesh: Mesh) => faceMask(mesh, isGilt);

// Which corners of a mesh are lamps that never go out (LAMP): the scene lights them at night, as
// warmly as a lantern part at full glow, and leaves them their colour by day.
export const lampMask = (mesh: Mesh) => faceMask(mesh, isLamp);

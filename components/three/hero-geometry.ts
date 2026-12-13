// The hero's plain-data meshes (lib/landmarks/, lib/hero/rete.ts) as Three.js objects: a
// BufferGeometry with one normal per face and vertex colours in linear light, and the placement of
// a moving part's copies as instance matrices.
import {
  BufferAttribute,
  BufferGeometry,
  Euler,
  InstancedBufferAttribute,
  type InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { type RGB, toLinear } from "@/lib/landmarks/colour";
import type { Mesh } from "@/lib/landmarks/mesh";
import {
  copiesOf,
  glowAt,
  type HopPoint,
  hopAt,
  measurePath,
  type MovingPart,
  type PathPoint,
  pointAlong,
  sequenceCount,
  spinAngle,
  travelShare,
} from "@/lib/landmarks/model";
import { isGilt, isLamp } from "@/lib/landmarks/tones";
import type { Transform } from "@/lib/landmarks/vec";

type GeometryOptions = {
  // Two attributes that mark faces by their colour: `trim`, 1 on the corners of gilt faces (the
  // trim that brightens on hover, trimMask), and `lamp`, 1 on the corners of lamp glass (lit at
  // night, lampMask).
  marks?: boolean;
  // A `glowLevel` attribute with one value per copy, for a lantern part drawn instanced.
  glowCopies?: number;
};

// sRGB channel to linear light, remembered: a landmark repeats a few dozen colours many times.
function linearChannels() {
  const known = new Map<number, number>();

  return (channel: number) => {
    let linear = known.get(channel);
    if (linear === undefined) {
      linear = toLinear([channel, 0, 0])[0];
      known.set(channel, linear);
    }

    return linear;
  };
}

export function landmarkGeometry(mesh: Mesh, options: GeometryOptions = {}): BufferGeometry {
  const positions = Float32Array.from(mesh.positions);
  const normals = new Float32Array(positions.length);
  // The mesh's colours are sRGB; a vertex colour attribute is read as linear light.
  const colors = new Float32Array(mesh.colors.length);
  const marks = options.marks
    ? { trim: new Float32Array(positions.length / 3), lamp: new Float32Array(positions.length / 3) }
    : undefined;
  const linear = linearChannels();
  // Each colour's marks, worked out once: [gilt, lamp].
  const known = new Map<string, readonly [number, number]>();
  for (let at = 0; at < positions.length; at += 9) {
    // One normal per face, so the shading stays flat: the cross product of two edges.
    const [ax, ay, az] = [positions[at] ?? 0, positions[at + 1] ?? 0, positions[at + 2] ?? 0];
    const [ux, uy, uz] = [
      (positions[at + 3] ?? 0) - ax,
      (positions[at + 4] ?? 0) - ay,
      (positions[at + 5] ?? 0) - az,
    ];
    const [vx, vy, vz] = [
      (positions[at + 6] ?? 0) - ax,
      (positions[at + 7] ?? 0) - ay,
      (positions[at + 8] ?? 0) - az,
    ];
    const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const size = Math.hypot(nx, ny, nz) || 1;
    const rgb: RGB = [mesh.colors[at] ?? 0, mesh.colors[at + 1] ?? 0, mesh.colors[at + 2] ?? 0];
    const key = rgb.join(",");
    let mark = known.get(key);
    if (mark === undefined) {
      mark = [isGilt(rgb) ? 1 : 0, isLamp(rgb) ? 1 : 0];
      known.set(key, mark);
    }
    for (let corner = 0; corner < 3; corner += 1) {
      const offset = at + corner * 3;
      normals.set([nx / size, ny / size, nz / size], offset);
      colors.set([linear(rgb[0]), linear(rgb[1]), linear(rgb[2])], offset);
      if (marks) {
        marks.trim[offset / 3] = mark[0];
        marks.lamp[offset / 3] = mark[1];
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new BufferAttribute(normals, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  if (marks) {
    geometry.setAttribute("trim", new BufferAttribute(marks.trim, 1));
    geometry.setAttribute("lamp", new BufferAttribute(marks.lamp, 1));
  }
  if (options.glowCopies !== undefined) {
    geometry.setAttribute(
      "glowLevel",
      new InstancedBufferAttribute(new Float32Array(options.glowCopies), 1),
    );
  }
  geometry.computeBoundingSphere();

  return geometry;
}

// Scratch objects for composing transforms, so that none is made per transform.
const scratch = {
  step: new Matrix4(),
  position: new Vector3(),
  quaternion: new Quaternion(),
  euler: new Euler(),
  scale: new Vector3(),
};

const HIDDEN = new Matrix4().makeScale(0, 0, 0);
const IDENTITY = new Matrix4();

// The matrix of transforms applied in order, the first innermost: as lib/landmarks/vec.ts places a
// point (scaled, then turned about x, y, z in three's "XYZ" order, then moved).
export function composeTransforms(transforms: readonly Transform[], target: Matrix4): Matrix4 {
  const { step, position, quaternion, euler, scale } = scratch;
  target.identity();
  for (const transform of transforms) {
    const [x, y, z] = transform.position ?? [0, 0, 0];
    const [rx, ry, rz] = transform.rotation ?? [0, 0, 0];
    const factor = transform.scale ?? 1;
    const [sx, sy, sz] = typeof factor === "number" ? [factor, factor, factor] : factor;
    step.compose(
      position.set(x, y, z),
      quaternion.setFromEuler(euler.set(rx, ry, rz, "XYZ")),
      scale.set(sx, sy, sz),
    );
    target.premultiply(step);
  }

  return target;
}

// Places a moving part's copies in its instanced mesh, frame by frame, without allocating: each
// copy's own placement and the pivot are worked out once, and a copy's matrix is written, and sent
// to the GPU, only when it can have changed. A glowing node or window never moves; a sprite's
// rows change only when one more appears; a lantern's glow is sent only when a level changes.
export type PartPlacer = (mesh: InstancedMesh, seconds: number) => void;

export function partPlacer(part: MovingPart): PartPlacer {
  const copies = copiesOf(part);
  const count = copies.length;
  const pivot = new Matrix4().makeTranslation(...part.pivot);
  // Each copy's own placement, and the same with the pivot: where it rests.
  const own = copies.map((transform) => composeTransforms([transform], new Matrix4()));
  const rest = own.map((matrix) => matrix.clone().premultiply(pivot));
  const { motion } = part;
  const path =
    motion.kind === "travel" ? { motion, ...measurePath(motion.path, motion.closed) } : undefined;
  const point: PathPoint = { x: 0, y: 0, z: 0, heading: 0 };
  const hop: HopPoint = { share: 0, lift: 0 };
  const step = new Matrix4();
  const matrix = new Matrix4();
  // The frame's time and how many copies it shows, for the functions below, which are made once.
  let now = 0;
  let shown = count;
  // How many copies are drawn where they rest, as last written into which mesh: -1 before the
  // first frame, and again for a new mesh.
  let written = -1;
  let target: InstancedMesh | undefined;

  const resting = (copy: number) => (copy < shown ? (rest[copy] ?? HIDDEN) : HIDDEN);
  // The pivot, then `step`, then the copy's own placement.
  const stepped = (copy: number) =>
    matrix.multiplyMatrices(pivot, step).multiply(own[copy] ?? IDENTITY);
  const travelled = (copy: number) => {
    if (path) pointAlong(path, travelShare(path.motion, copy, count, now), point);
    step.makeRotationY(point.heading).setPosition(point.x, point.y, point.z);

    return stepped(copy);
  };

  const placeAll = (mesh: InstancedMesh, place: (copy: number) => Matrix4) => {
    for (let copy = 0; copy < count; copy += 1) mesh.setMatrixAt(copy, place(copy));
    mesh.instanceMatrix.needsUpdate = true;
  };

  const placeMoving = (mesh: InstancedMesh) => {
    switch (motion.kind) {
      case "pulse":
      case "sequence":
        // Copies that never move: written once, or, for a sprite, again when a row appears.
        shown =
          motion.kind === "sequence" && motion.effect === "show" ? sequenceCount(part, now) : count;
        if (shown !== written) {
          written = shown;
          placeAll(mesh, resting);
        }
        break;
      case "spin": {
        const angle = spinAngle(motion, now);
        if (motion.axis === "x") step.makeRotationX(angle);
        else if (motion.axis === "y") step.makeRotationY(angle);
        else step.makeRotationZ(angle);
        placeAll(mesh, stepped);
        break;
      }
      case "hop": {
        hopAt(motion, now, hop);
        const [x, y, z] = motion.to;
        step.makeTranslation(x * hop.share, y * hop.share + hop.lift, z * hop.share);
        placeAll(mesh, stepped);
        break;
      }
      case "travel":
        placeAll(mesh, travelled);
        break;
    }
  };

  return (mesh, seconds) => {
    if (mesh !== target) {
      target = mesh;
      written = -1;
    }
    now = seconds;
    placeMoving(mesh);
    const glow = part.glow ? mesh.geometry.getAttribute("glowLevel") : undefined;
    if (!(glow instanceof InstancedBufferAttribute)) return;
    let changed = false;
    for (let copy = 0; copy < count; copy += 1) {
      // As the attribute stores it, so that an unchanged level compares equal.
      const level = Math.fround(glowAt(part, copy, seconds));
      if (glow.getX(copy) !== level) {
        glow.setX(copy, level);
        changed = true;
      }
    }
    if (changed) glow.needsUpdate = true;
  };
}

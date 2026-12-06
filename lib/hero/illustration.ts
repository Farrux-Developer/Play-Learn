// The hero scene drawn flat: the same islands, seen by the resting camera, as SVG shapes.
// It runs on the server only, so none of Three.js reaches the browser through it.
import { Color, Matrix4, type PerspectiveCamera, Quaternion, Vector3 } from "three";
import { type DirectionId, directionIds } from "@/lib/content";
import { createRestingCamera, stageFraction } from "@/lib/hero/camera";
import { createIslandParts } from "@/lib/hero/island-geometry";
import { labelAnchor } from "@/lib/hero/labels";
import {
  GLOW,
  islandLayouts,
  LIGHT,
  pathLinks,
  STAGE,
  SUNSET_POSITION,
  type Vec3,
} from "@/lib/hero/layout";
import { pathAnchor, pathPoints } from "@/lib/hero/paths";
import { clouds, stars } from "@/lib/hero/sky";
import { type Look, looks } from "@/lib/theme/atmosphere";

export type Illustration = {
  glows: { id: DirectionId; color: string; cx: number; cy: number; rx: number; ry: number }[];
  links: {
    d: string;
    // The ends, with the colors of the islands they leave and reach.
    from: { color: string; x: number; y: number };
    to: { color: string; x: number; y: number };
  }[];
  // `fill` is the night's colour, `day` the day's.
  faces: { d: string; fill: string; day: string }[];
  // The night's stars and the day's clouds, placed by the resting camera.
  stars: { cx: number; cy: number; r: number; opacity: number }[];
  clouds: { cx: number; cy: number; rx: number; ry: number; opacity: number }[];
};

const up = new Vector3(0, 1, 0);

// What Three's Lambert material shows under the scene's lights, with tone mapping off: the
// ambient light and the sun, each with its colour, from the `look` the scene has (the night's, a
// white light as the scene always had, when none is given) and the sun at `sunPosition`.
export function shade(
  color: Color,
  normal: Vector3,
  look: Look = looks.night,
  sunPosition: Vec3 = LIGHT.sunPosition,
): string {
  const sunDirection = new Vector3(...sunPosition).normalize();
  const ambient = new Color(look.ambient.color).multiplyScalar(LIGHT.ambient * look.ambient.scale);
  const sun = new Color(look.sun.color).multiplyScalar(
    LIGHT.sun * look.sun.scale * Math.max(0, normal.dot(sunDirection)),
  );

  return `#${color
    .clone()
    .multiply(ambient.add(sun))
    .multiplyScalar(1 / Math.PI)
    .getHexString()}`;
}

function islandPoint(id: DirectionId, height: number) {
  const [x, y, z] = islandLayouts[id].position;

  return new Vector3(x, y + height, z);
}

// A point of the scene in viewBox units, rounded to keep the markup small.
function toStage(point: Vector3, camera: PerspectiveCamera) {
  const { x, y } = stageFraction(point, camera);
  const round = (value: number) => Math.round(value * 10) / 10;

  return { x: round(x * STAGE.width), y: round(y * STAGE.height) };
}

function islandFaces(id: DirectionId, camera: PerspectiveCamera) {
  const { position, yaw } = islandLayouts[id];
  const toWorld = new Matrix4().compose(
    new Vector3(...position),
    new Quaternion().setFromAxisAngle(up, yaw),
    new Vector3(1, 1, 1),
  );
  const faces: { d: string; fill: string; day: string; layer: number; distance: number }[] = [];

  for (const { geometry, color, layer } of createIslandParts(id)) {
    const vertices = geometry.getAttribute("position");
    const corner = (index: number) =>
      new Vector3().fromBufferAttribute(vertices, index).applyMatrix4(toWorld);

    for (let first = 0; first < vertices.count; first += 3) {
      const [a, b, c] = [corner(first), corner(first + 1), corner(first + 2)];
      const normal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a));
      // A face that looks away from the camera is never seen.
      if (normal.dot(new Vector3().subVectors(camera.position, a)) <= 0) continue;

      const [from, via, to] = [toStage(a, camera), toStage(b, camera), toStage(c, camera)];
      const centre = new Vector3().add(a).add(b).add(c).divideScalar(3);
      faces.push({
        d: `M${from.x} ${from.y}L${via.x} ${via.y}L${to.x} ${to.y}Z`,
        fill: shade(color, normal.normalize()),
        day: shade(color, normal, looks.day, SUNSET_POSITION),
        layer,
        distance: camera.position.distanceTo(centre),
      });
    }
    geometry.dispose();
  }

  // Painted in this order, nearer faces cover farther ones.
  return faces.sort((one, other) => one.layer - other.layer || other.distance - one.distance);
}

// Consecutive faces of one colour, in both themes, become one path, which keeps the page's markup
// small.
function joinNeighbours(faces: readonly { d: string; fill: string; day: string }[]) {
  const paths: { d: string; fill: string; day: string }[] = [];
  for (const { d, fill, day } of faces) {
    const last = paths.at(-1);
    if (last?.fill === fill && last.day === day) last.d += d;
    else paths.push({ d, fill, day });
  }

  return paths;
}

function glowUnder(id: DirectionId, camera: PerspectiveCamera) {
  const centre = islandPoint(id, GLOW.y);
  // The camera's own axes: a glow always faces it.
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const above = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const middle = toStage(centre, camera);
  const side = toStage(centre.clone().addScaledVector(right, GLOW.width / 2), camera);
  const top = toStage(centre.clone().addScaledVector(above, GLOW.height / 2), camera);

  return {
    id,
    color: islandLayouts[id].color,
    cx: middle.x,
    cy: middle.y,
    rx: Math.round(Math.abs(side.x - middle.x)),
    ry: Math.round(Math.abs(middle.y - top.y)),
  };
}

function starsOf(camera: PerspectiveCamera) {
  return stars.map(({ position, size, brightness }) => {
    const { x, y } = toStage(new Vector3(...position), camera);

    return {
      cx: x,
      cy: y,
      r: Math.round(size * 10) / 10,
      opacity: Math.round(brightness * 100) / 100,
    };
  });
}

function cloudsOf(camera: PerspectiveCamera) {
  const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const above = new Vector3().setFromMatrixColumn(camera.matrixWorld, 1);

  return clouds.map(({ position, width, height, opacity }) => {
    const centre = new Vector3(...position);
    const middle = toStage(centre, camera);
    const side = toStage(centre.clone().addScaledVector(right, width / 2), camera);
    const top = toStage(centre.clone().addScaledVector(above, height / 2), camera);

    return {
      cx: middle.x,
      cy: middle.y,
      rx: Math.round(Math.abs(side.x - middle.x)),
      ry: Math.round(Math.abs(middle.y - top.y)),
      opacity,
    };
  });
}

function link([from, to]: readonly [DirectionId, DirectionId], camera: PerspectiveCamera) {
  const points = pathPoints(from, to).map((point) => toStage(point, camera));
  const d = points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join("");
  const end = (id: DirectionId) => ({
    color: islandLayouts[id].color,
    ...toStage(pathAnchor(id), camera),
  });

  return { d, from: end(from), to: end(to) };
}

export function buildIllustration(): Illustration {
  const camera = createRestingCamera();
  const distance = (id: DirectionId) => camera.position.distanceTo(islandPoint(id, 0));
  const farToNear = [...directionIds].sort((one, other) => distance(other) - distance(one));

  return {
    glows: farToNear.map((id) => glowUnder(id, camera)),
    links: pathLinks.map((ends) => link(ends, camera)),
    faces: joinNeighbours(farToNear.flatMap((id) => islandFaces(id, camera))),
    stars: starsOf(camera),
    clouds: cloudsOf(camera),
  };
}

// Where each island's label sits, as fractions of the stage.
export function labelAnchors(): Record<DirectionId, { x: number; y: number }> {
  return {
    web: labelAnchor("web"),
    ai: labelAnchor("ai"),
    backend: labelAnchor("backend"),
    "game-dev": labelAnchor("game-dev"),
  };
}

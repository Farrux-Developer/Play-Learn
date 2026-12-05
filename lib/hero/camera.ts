import { PerspectiveCamera, type Vector3 } from "three";
import { STAGE, type Vec3 } from "@/lib/hero/layout";

export const CAMERA: { fov: number; near: number; far: number; position: Vec3; target: Vec3 } = {
  fov: 32,
  near: 0.5,
  far: 60,
  position: [0, 4.2, 13],
  target: [0, -0.1, 0],
};

// The camera before any parallax. The illustration is drawn exactly as this camera sees.
export function createRestingCamera(): PerspectiveCamera {
  const camera = new PerspectiveCamera(
    CAMERA.fov,
    STAGE.width / STAGE.height,
    CAMERA.near,
    CAMERA.far,
  );
  camera.position.set(...CAMERA.position);
  camera.lookAt(...CAMERA.target);
  camera.updateMatrixWorld();

  return camera;
}

// Where a point of the scene appears to `camera`, as fractions from the top left corner.
export function stageFraction(point: Vector3, camera: PerspectiveCamera) {
  const projected = point.clone().project(camera);

  return { x: (projected.x + 1) / 2, y: (1 - projected.y) / 2 };
}

export type Rect = { left: number; top: number; width: number; height: number };

// The arguments for `PerspectiveCamera.setViewOffset` that make a canvas larger than the stage
// show the resting view exactly over the stage.
export function stageViewOffset(canvas: Rect, stage: Rect) {
  return {
    fullWidth: stage.width,
    fullHeight: stage.height,
    x: canvas.left - stage.left,
    y: canvas.top - stage.top,
    width: canvas.width,
    height: canvas.height,
  };
}

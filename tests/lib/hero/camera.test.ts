import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CAMERA, cameraDistance, project, restingPose } from "@/lib/hero/camera";
import { RING } from "@/lib/hero/layout";

function threeCamera(aspect: number) {
  const pose = restingPose(aspect);
  const camera = new PerspectiveCamera(CAMERA.fov, aspect, CAMERA.near, CAMERA.far);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();

  return camera;
}

describe("the hero's camera", () => {
  it.each([16 / 9, 4 / 3, 1])("projects as Three.js does on a stage of %f", (aspect) => {
    const camera = threeCamera(aspect);
    for (const point of [
      [0, 0, 0],
      [RING.radius, RING.y, 0],
      [-1, 1.5, RING.radius],
      [2, -0.5, -RING.radius],
    ] as const) {
      const expected = new Vector3(...point).project(camera);
      const actual = project([...point], restingPose(aspect), aspect);

      expect(actual.x).toBeCloseTo((expected.x + 1) / 2, 6);
      expect(actual.y).toBeCloseTo((1 - expected.y) / 2, 6);
    }
  });

  it("keeps the whole ring in view, whatever the stage's shape", () => {
    for (const aspect of [16 / 9, 4 / 3, 1, 0.8]) {
      const pose = restingPose(aspect);
      for (const x of [-RING.radius - 1.2, RING.radius + 1.2]) {
        const { x: across } = project([x, RING.y, 0], pose, aspect);

        expect(across).toBeGreaterThan(0);
        expect(across).toBeLessThan(1);
      }
    }
  });

  it("stands further back on a narrower stage", () => {
    expect(cameraDistance(1)).toBeGreaterThan(cameraDistance(16 / 9));
  });
});

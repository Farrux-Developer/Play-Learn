import { describe, expect, it } from "vitest";
import { directionIds } from "@/lib/content";
import { createRestingCamera } from "@/lib/hero/camera";
import { labelShift } from "@/lib/hero/labels";

const stage = { width: 800, height: 600 };

describe("labelShift", () => {
  it("is zero at the start, so labels do not jump when the 3D scene takes over", () => {
    for (const id of directionIds) {
      const shift = labelShift(id, 0, createRestingCamera(), stage);

      expect(shift.x, id).toBeCloseTo(0);
      expect(shift.y, id).toBeCloseTo(0);
    }
  });

  it("moves a label left when the camera moves right", () => {
    const camera = createRestingCamera();
    camera.position.x += 1;
    camera.updateMatrixWorld();

    expect(labelShift("web", 0, camera, stage).x).toBeLessThan(-10);
  });

  it("follows the island as it rises", () => {
    // The web island bobs at 0.7 radians per second, so it is rising one second in.
    expect(labelShift("web", 1, createRestingCamera(), stage).y).toBeLessThan(-1);
  });

  it("grows with the stage", () => {
    const camera = createRestingCamera();
    camera.position.x += 1;
    camera.updateMatrixWorld();
    const small = labelShift("ai", 0, camera, stage).x;
    const large = labelShift("ai", 0, camera, { width: 1600, height: 1200 }).x;

    expect(large).toBeCloseTo(small * 2);
  });
});

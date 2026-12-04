import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CAMERA, createRestingCamera, stageFraction, stageViewOffset } from "@/lib/hero/camera";

describe("resting camera", () => {
  it("puts the point it looks at in the centre of the stage", () => {
    const centre = stageFraction(new Vector3(...CAMERA.target), createRestingCamera());

    expect(centre.x).toBeCloseTo(0.5);
    expect(centre.y).toBeCloseTo(0.5);
  });
});

describe("stageViewOffset", () => {
  const stage = { left: 500, top: 40, width: 600, height: 450 };
  const canvas = { left: 0, top: 0, width: 1200, height: 560 };

  it("changes nothing when the canvas is the stage", () => {
    expect(stageViewOffset(stage, stage)).toEqual({
      fullWidth: 600,
      fullHeight: 450,
      x: 0,
      y: 0,
      width: 600,
      height: 450,
    });
  });

  it("extends the view over a canvas that is larger than the stage", () => {
    expect(stageViewOffset(canvas, stage)).toEqual({
      fullWidth: 600,
      fullHeight: 450,
      x: -500,
      y: -40,
      width: 1200,
      height: 560,
    });
  });

  it("keeps a point over the same place of the stage", () => {
    const view = stageViewOffset(canvas, stage);
    const camera = createRestingCamera();
    camera.setViewOffset(view.fullWidth, view.fullHeight, view.x, view.y, view.width, view.height);

    const point = new Vector3(1, 0.5, -1);
    const onCanvas = stageFraction(point, camera);
    const onStage = stageFraction(point, createRestingCamera());

    expect(onCanvas.x * canvas.width).toBeCloseTo(stage.left + onStage.x * stage.width, 3);
    expect(onCanvas.y * canvas.height).toBeCloseTo(stage.top + onStage.y * stage.height, 3);
  });
});

"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { MathUtils, PerspectiveCamera } from "three";
import { directionIds } from "@/lib/content";
import { CAMERA, createRestingCamera, stageViewOffset } from "@/lib/hero/camera";
import { labelShift } from "@/lib/hero/labels";
import { MAX_FRAME_SECONDS, parallaxOffset } from "@/lib/hero/motion";

// How quickly the camera catches up with the pointer.
const CAMERA_DAMPING = 3;

type StageRigProps = {
  clockRef: RefObject<number>;
  // The box of the illustration, which holds the labels.
  stageRef: RefObject<HTMLElement | null>;
  onStageResize: (width: number) => void;
};

// Frames the stage inside the larger canvas, turns the camera with the pointer, and keeps each
// label on its island.
export function StageRig({ clockRef, stageRef, onStageResize }: StageRigProps) {
  const get = useThree((state) => state.get);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const pointerRef = useRef({ x: 0, y: 0 });
  const stageSizeRef = useRef({ width: 0, height: 0 });
  // The scene's camera without its view offset: it sees exactly the stage.
  const labelCamera = useMemo(() => createRestingCamera(), []);

  // The pointer is followed across the whole window, because text lies over the canvas.
  useEffect(() => {
    const follow = (event: PointerEvent) => {
      pointerRef.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
    };
    const settle = () => {
      pointerRef.current = { x: 0, y: 0 };
    };
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", settle);

    return () => {
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", settle);
    };
  }, []);

  // The view offset depends on where the stage sits inside the canvas.
  useLayoutEffect(() => {
    const { camera, gl } = get();
    const stage = stageRef.current;
    if (!stage || !(camera instanceof PerspectiveCamera)) return;

    const frame = () => {
      const canvasBox = gl.domElement.getBoundingClientRect();
      const stageBox = stage.getBoundingClientRect();
      if (stageBox.width === 0 || stageBox.height === 0) return;

      const view = stageViewOffset(
        { left: canvasBox.left, top: canvasBox.top, width: size.width, height: size.height },
        stageBox,
      );
      camera.setViewOffset(
        view.fullWidth,
        view.fullHeight,
        view.x,
        view.y,
        view.width,
        view.height,
      );
      stageSizeRef.current = { width: stageBox.width, height: stageBox.height };
      onStageResize(stageBox.width);
      invalidate();
    };
    frame();

    const observer = new ResizeObserver(frame);
    observer.observe(stage);

    return () => {
      observer.disconnect();
    };
  }, [get, size, stageRef, invalidate, onStageResize]);

  // The labels go back to their resting places when the scene leaves.
  useEffect(() => {
    const stage = stageRef.current;

    return () => {
      for (const label of stage?.querySelectorAll<HTMLElement>("[data-direction]") ?? []) {
        label.style.translate = "";
      }
    };
  }, [stageRef]);

  useFrame(({ camera }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;

    const seconds = Math.min(delta, MAX_FRAME_SECONDS);
    const [restX, restY] = CAMERA.position;
    const offset = parallaxOffset(pointerRef.current);
    const { x, y } = camera.position;
    camera.position.x = MathUtils.damp(x, restX + offset.x, CAMERA_DAMPING, seconds);
    camera.position.y = MathUtils.damp(y, restY + offset.y, CAMERA_DAMPING, seconds);
    camera.lookAt(...CAMERA.target);
    camera.updateMatrixWorld();

    labelCamera.position.copy(camera.position);
    labelCamera.quaternion.copy(camera.quaternion);
    labelCamera.updateMatrixWorld();
    for (const id of directionIds) {
      const label = stageRef.current?.querySelector<HTMLElement>(`[data-direction="${id}"]`);
      if (!label) continue;

      const shift = labelShift(id, clockRef.current, labelCamera, stageSizeRef.current);
      label.style.translate = `${shift.x.toFixed(1)}px ${shift.y.toFixed(1)}px`;
    }
  });

  return null;
}

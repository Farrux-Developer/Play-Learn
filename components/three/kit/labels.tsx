"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo } from "react";
import { Vector3 } from "three";

export type LabelPoint = readonly [x: number, y: number, z: number];

// Keeps the page's labels over their objects while the camera turns: the layer is an ordinary
// element over the canvas, its children in the order of `points`. The labels stay HTML, opaque and
// in the page's font, and nothing renders React in the frame.
export function LabelTracker({
  layer,
  points,
}: {
  layer: RefObject<HTMLElement | null>;
  points: readonly LabelPoint[];
}) {
  const at = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }) => {
    const labels = layer.current?.children;
    if (!labels) return;
    points.forEach((point, index) => {
      const label = labels.item(index);
      if (!(label instanceof HTMLElement)) return;
      at.set(...point).project(camera);
      label.style.left = `${String(((at.x + 1) / 2) * size.width)}px`;
      label.style.top = `${String(((1 - at.y) / 2) * size.height)}px`;
    });
  });

  return null;
}

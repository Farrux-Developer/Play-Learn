"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type BufferGeometry, Color, type InstancedMesh, type Material, Object3D } from "three";
import { landmarkGeometry } from "@/components/three/hero-geometry";
import type { Mesh } from "@/lib/landmarks/mesh";

// One copy of a thing: where it stands, how big it is, how it is turned and what it is tinted.
export type Item = {
  readonly at: readonly [number, number, number];
  readonly scale?: number | readonly [number, number, number];
  // Radians about x, y and z.
  readonly turn?: readonly [number, number, number];
  // #rrggbb, multiplied with the geometry's own colours; white by default.
  readonly colour?: string;
};

// A modelled mesh (lib/landmarks) as a geometry that goes with the component.
export function useModel(make: () => Mesh): BufferGeometry {
  // The model is a constant of its component: `make` is read once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geometry = useMemo(() => landmarkGeometry(make()), []);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  return geometry;
}

// Numbers kept per copy: position, scale, turn, colour.
const STRIDE = 12;
const CLOSE = 5e-4;

const scales = ({ scale = 1 }: Item): readonly [number, number, number] =>
  typeof scale === "number" ? [scale, scale, scale] : scale;

type InstancesProps = {
  geometry: BufferGeometry;
  material: Material;
  items: readonly Item[];
  // The most copies at once. Keep it constant: a new capacity makes a new mesh.
  capacity?: number;
  // How fast a copy eases to its new place, per second; 0 jumps.
  ease?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  // A click on a copy, unless it ended a drag of the camera.
  onPick?: (index: number) => void;
  // Added to a copy's height in every frame, for what floats or hops; keeps the scene drawing.
  bob?: (index: number, seconds: number) => number;
};

// Many copies of one thing in one draw call. A copy whose item changes eases to it, a new one grows
// out of the ground, and one that is gone shrinks away, so a world can be told only what it holds.
export function Instances({
  geometry,
  material,
  items,
  capacity = items.length,
  ease = 9,
  castShadow = false,
  receiveShadow = false,
  onPick,
  bob,
}: InstancesProps) {
  const ref = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const tools = useMemo(() => ({ dummy: new Object3D(), colour: new Color() }), []);
  const shown = useRef({ now: new Float32Array(0), count: 0, isDirty: true });

  useEffect(() => {
    const state = shown.current;
    if (state.now.length !== capacity * STRIDE) {
      state.now = new Float32Array(capacity * STRIDE);
      state.count = 0;
    }
    state.isDirty = true;
    invalidate();
  }, [items, capacity, invalidate]);

  useFrame((_, delta) => {
    const mesh = ref.current;
    const state = shown.current;
    if (!mesh || (!state.isDirty && !bob) || state.now.length === 0) return;
    const { dummy, colour } = tools;
    const { now } = state;
    const k = ease <= 0 ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * ease);
    const seconds = performance.now() / 1000;
    const total = Math.min(items.length, capacity);
    let isMoving = false;
    let count = total;
    for (let index = 0; index < Math.max(total, state.count); index += 1) {
      const at = index * STRIDE;
      const item = index < total ? items[index] : undefined;
      const isNew = index >= state.count;
      const target: number[] = [];
      if (item) {
        colour.set(item.colour ?? "#ffffff");
        target.push(...item.at, ...scales(item), ...(item.turn ?? [0, 0, 0]));
        target.push(colour.r, colour.g, colour.b);
      } else {
        for (let i = 0; i < STRIDE; i += 1) target.push(now[at + i] ?? 0);
        target[3] = target[4] = target[5] = 0;
      }
      if (isNew) {
        for (let i = 0; i < STRIDE; i += 1) now[at + i] = target[i] ?? 0;
        if (ease > 0) now[at + 3] = now[at + 4] = now[at + 5] = 0;
      }
      for (let i = 0; i < STRIDE; i += 1) {
        const gap = (target[i] ?? 0) - (now[at + i] ?? 0);
        if (Math.abs(gap) < CLOSE) {
          now[at + i] = target[i] ?? 0;
          continue;
        }
        now[at + i] = (now[at + i] ?? 0) + gap * k;
        isMoving = true;
      }
      // A copy on its way out stays drawn until it is small enough to drop.
      if (!item && (now[at + 3] ?? 0) > 0.01) count = index + 1;
      dummy.position.set(
        now[at] ?? 0,
        (now[at + 1] ?? 0) + (bob?.(index, seconds) ?? 0),
        now[at + 2] ?? 0,
      );
      dummy.scale.set(
        Math.max(1e-4, now[at + 3] ?? 0),
        Math.max(1e-4, now[at + 4] ?? 0),
        Math.max(1e-4, now[at + 5] ?? 0),
      );
      dummy.rotation.set(now[at + 6] ?? 0, now[at + 7] ?? 0, now[at + 8] ?? 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, colour.setRGB(now[at + 9] ?? 1, now[at + 10] ?? 1, now[at + 11] ?? 1));
    }
    state.count = count;
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (onPick) mesh.computeBoundingSphere();
    state.isDirty = isMoving;
    if (isMoving) invalidate();
  });

  const pick = (event: ThreeEvent<MouseEvent>) => {
    if (!onPick || event.instanceId === undefined || event.delta > 6) return;
    event.stopPropagation();
    onPick(event.instanceId);
  };

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, Math.max(1, capacity)]}
      frustumCulled={false}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      onClick={onPick ? pick : undefined}
      onPointerOver={
        onPick
          ? () => {
              canvas.style.setProperty("cursor", "pointer");
            }
          : undefined
      }
      onPointerOut={
        onPick
          ? () => {
              canvas.style.removeProperty("cursor");
            }
          : undefined
      }
    />
  );
}

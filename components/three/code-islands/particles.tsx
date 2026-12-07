"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  type InstancedMesh,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { glowAt } from "@/lib/theme/atmosphere";

const FIREFLIES = 36;

// Fireflies that wander round the islands and glow (the bloom catches them). One instanced mesh,
// moved each frame by arithmetic.
export function Fireflies({
  dayRef,
  color,
  area,
}: {
  dayRef: RefObject<number>;
  color: string;
  area: { x: number; z: number; width: number; depth: number; top: number };
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shape = useMemo(() => new SphereGeometry(0.05, 6, 4), []);
  const flies = useMemo(
    () =>
      Array.from({ length: FIREFLIES }, (_, index) => ({
        x: area.x + (((index * 37) % 100) / 100 - 0.5) * area.width,
        y: area.top + 0.6 + ((index * 53) % 100) / 40,
        z: area.z + (((index * 71) % 100) / 100 - 0.5) * area.depth,
        phase: index * 1.7,
      })),
    [area.x, area.z, area.width, area.depth, area.top],
  );
  const scratch = useMemo(
    () => ({
      matrix: new Matrix4(),
      still: new Quaternion(),
      at: new Vector3(),
      size: new Vector3(),
    }),
    [],
  );
  const tint = useMemo(() => new Color(color), [color]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const { matrix, still, at, size } = scratch;
    const glow = glowAt(dayRef.current);
    for (const [index, fly] of flies.entries()) {
      at.set(
        fly.x + Math.sin(time * 0.5 + fly.phase) * 0.8,
        fly.y + Math.sin(time * 0.9 + fly.phase * 2) * 0.3,
        fly.z + Math.cos(time * 0.4 + fly.phase) * 0.8,
      );
      const pulse = (0.6 + 0.4 * Math.sin(time * 3 + fly.phase)) * (0.4 + glow * 0.6);
      size.setScalar(pulse);
      matrix.compose(at, still, size);
      mesh.current?.setMatrixAt(index, matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[shape, undefined, FIREFLIES]} frustumCulled={false}>
      <meshBasicMaterial
        color={tint.clone().multiplyScalar(2.5)}
        blending={AdditiveBlending}
        depthWrite={false}
        transparent
        toneMapped={false}
      />
    </instancedMesh>
  );
}

const PUFFS = 14;
// How long a puff of dust lives, in seconds, and how often the feet kick one up while running.
const PUFF_LIFE = 0.55;
const PUFF_EVERY = 0.07;

type Puff = { x: number; y: number; z: number; age: number; dx: number; dz: number };

// Dust at the robot's feet while it runs, and a burst when it lands: small puffs that rise, spread
// and shrink away.
export function Dust({
  source,
  color,
}: {
  // Where the feet are, and whether they kick up dust now; `landed` asks for a burst once.
  source: RefObject<{ x: number; y: number; z: number; isKicking: boolean; landed: boolean }>;
  color: string;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shape = useMemo(() => new SphereGeometry(0.09, 6, 4), []);
  const puffs = useRef<Puff[]>([]);
  const timer = useRef(0);
  const scratch = useMemo(
    () => ({
      matrix: new Matrix4(),
      still: new Quaternion(),
      at: new Vector3(),
      size: new Vector3(),
    }),
    [],
  );

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    const feet = source.current;
    const spawn = (count: number) => {
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        puffs.current.push({
          x: feet.x,
          y: feet.y + 0.05,
          z: feet.z,
          age: 0,
          dx: Math.cos(angle) * 0.9,
          dz: Math.sin(angle) * 0.9,
        });
      }
    };
    timer.current += step;
    if (feet.isKicking && timer.current > PUFF_EVERY) {
      timer.current = 0;
      spawn(1);
    }
    if (feet.landed) {
      assign(feet, { landed: false });
      spawn(6);
    }
    puffs.current = puffs.current
      .map((puff) => ({
        ...puff,
        age: puff.age + step,
        x: puff.x + puff.dx * step,
        y: puff.y + step * 0.6,
        z: puff.z + puff.dz * step,
      }))
      .filter((puff) => puff.age < PUFF_LIFE)
      .slice(-PUFFS);

    const { matrix, still, at, size } = scratch;
    for (let index = 0; index < PUFFS; index += 1) {
      const puff = puffs.current.at(index);
      const life = puff ? 1 - puff.age / PUFF_LIFE : 0;
      at.set(puff?.x ?? 0, puff?.y ?? -100, puff?.z ?? 0);
      size.setScalar(life * (1.4 - life * 0.6));
      matrix.compose(at, still, size);
      mesh.current?.setMatrixAt(index, matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[shape, undefined, PUFFS]} frustumCulled={false}>
      <meshBasicMaterial color={color} transparent opacity={0.55} depthWrite={false} />
    </instancedMesh>
  );
}

const SPARKS = 28;

// A burst of sparks: the boss's end. It plays once, from the moment `startedAt` is set.
export function Burst({
  at,
  color,
  startedAt,
}: {
  at: { x: number; y: number; z: number };
  color: string;
  startedAt: RefObject<number | null>;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shape = useMemo(() => new SphereGeometry(0.1, 6, 4), []);
  const directions = useMemo(
    () =>
      Array.from({ length: SPARKS }, (_, index) => {
        const y = 1 - (2 * (index + 0.5)) / SPARKS;
        const ring = Math.sqrt(1 - y * y);
        const angle = index * 2.399963;

        return new Vector3(Math.cos(angle) * ring, Math.abs(y) + 0.2, Math.sin(angle) * ring);
      }),
    [],
  );
  const scratch = useMemo(
    () => ({
      matrix: new Matrix4(),
      still: new Quaternion(),
      point: new Vector3(),
      size: new Vector3(),
    }),
    [],
  );

  useFrame(({ clock }) => {
    const start = startedAt.current;
    const age = start === null ? -1 : clock.elapsedTime - start;
    const { matrix, still, point, size } = scratch;
    for (const [index, direction] of directions.entries()) {
      const isLive = age >= 0 && age < 1.2;
      point.set(at.x, at.y, at.z).addScaledVector(direction, isLive ? age * 4 : 0);
      if (isLive) point.setY(point.y - age * age * 3);
      size.setScalar(isLive ? 1 - age / 1.2 : 0);
      matrix.compose(point, still, size);
      mesh.current?.setMatrixAt(index, matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[shape, undefined, SPARKS]} frustumCulled={false}>
      <meshBasicMaterial color={new Color(color).multiplyScalar(2)} toneMapped={false} />
    </instancedMesh>
  );
}

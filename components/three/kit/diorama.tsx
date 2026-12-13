"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { InstancedMesh } from "three";
import { landmarkGeometry, partPlacer } from "@/components/three/hero-geometry";
import { createLandmarkMaterial } from "@/components/three/hero-materials";
import { useKit } from "@/components/three/kit/scene-kit";
import { buildLandmark } from "@/lib/landmarks";
import type { Mesh } from "@/lib/landmarks/mesh";
import { copiesOf, type MovingPart } from "@/lib/landmarks/model";
import { islandBase } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkTones } from "@/lib/landmarks/tones";

// A modelled mesh with its trim and lamps, as the hero draws it. `key` names what `make` builds.
export function useLandmark(make: () => Mesh, key: string) {
  const kit = useKit();
  const geometry = useMemo(
    () => landmarkGeometry(make(), { marks: true }),
    // The function itself is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  const material = useMemo(() => createLandmarkMaterial(kit, { trim: { value: 0 } }), [kit]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return { geometry, material };
}

// A moving part of a landmark: a ring that turns, a cart that travels, a window that glows.
export function LandmarkPart({ part, isStill = false }: { part: MovingPart; isStill?: boolean }) {
  const kit = useKit();
  const ref = useRef<InstancedMesh>(null);
  const copies = copiesOf(part).length;
  const geometry = useMemo(
    () =>
      landmarkGeometry(part.mesh, { marks: true, ...(part.glow ? { glowCopies: copies } : {}) }),
    [part, copies],
  );
  const material = useMemo(
    () => createLandmarkMaterial(kit, { trim: { value: 0 }, lantern: Boolean(part.glow) }),
    [kit, part],
  );
  const place = useMemo(() => partPlacer(part), [part]);

  useEffect(() => {
    if (ref.current) place(ref.current, 0);

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [place, geometry, material]);

  useFrame(() => {
    if (!isStill && ref.current) place(ref.current, performance.now() / 1000);
  });

  return <instancedMesh ref={ref} args={[geometry, material, copies]} frustumCulled={false} />;
}

// One of the hero's landmarks, alive, on its own little island.
export function Landmark({
  id,
  at,
  scale,
  turn = 0,
}: {
  id: LandmarkId;
  at: readonly [number, number, number];
  scale: number;
  turn?: number;
}) {
  const model = buildLandmark(id, "scene");
  const { geometry, material } = useLandmark(() => model.body, id);

  return (
    <group position={[...at]} scale={scale} rotation-y={turn}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
      {model.parts.map((part) => (
        <LandmarkPart key={part.name} part={part} />
      ))}
    </group>
  );
}

// The floating island a game's world stands on, in its direction's colours: `radius` across the
// middle, its top at y = 0. `plain` covers the top in sand instead of the direction's colour.
export function GroundIsland({
  id,
  radius,
  height = 2.2,
  plain = false,
}: {
  id: LandmarkId;
  radius: number;
  height?: number;
  plain?: boolean;
}) {
  const { geometry, material } = useLandmark(
    () => {
      const tones = landmarkTones(id);

      return islandBase(plain ? { ...tones, top: tones.ganch, topLight: tones.ganch } : tones, {
        lod: "scene",
        seed: 5,
      });
    },
    `${id}:${String(plain)}`,
  );

  return (
    <mesh
      geometry={geometry}
      material={material}
      scale={[radius / 1.25, height, radius / 1.25]}
      receiveShadow
    />
  );
}

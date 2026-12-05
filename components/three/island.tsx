"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import type { Group, Mesh, Texture } from "three";
import { createIslandGeometry } from "@/lib/hero/island-geometry";
import { GLOW, type IslandLayout } from "@/lib/hero/layout";
import { islandPose } from "@/lib/hero/motion";

type IslandProps = {
  layout: IslandLayout;
  clockRef: RefObject<number>;
  glow: Texture;
};

// One floating island with the light under it. It spins and bobs on the scene's clock.
export function Island({ layout, clockRef, glow }: IslandProps) {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<Mesh>(null);
  const geometry = useMemo(() => createIslandGeometry(layout.id), [layout.id]);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  useFrame(() => {
    const pose = islandPose(layout, clockRef.current);
    if (groupRef.current) groupRef.current.position.y = layout.position[1] + pose.y;
    if (meshRef.current) meshRef.current.rotation.y = pose.yaw;
  });

  return (
    <group ref={groupRef} position={layout.position}>
      <mesh ref={meshRef} geometry={geometry} rotation-y={layout.yaw}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <sprite position={[0, GLOW.y, 0]} scale={[GLOW.width, GLOW.height, 1]}>
        <spriteMaterial map={glow} color={layout.color} opacity={GLOW.opacity} depthWrite={false} />
      </sprite>
    </group>
  );
}

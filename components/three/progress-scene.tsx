"use client";

import { Canvas, type CanvasProps, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { DayEasing, SceneLights, useDayRef } from "@/components/three/atmosphere";
import { palette } from "@/lib/design-tokens";

function ProgressCrystal({ progress }: { progress: number }) {
  const meshRef = useRef<Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.6;
  });

  return (
    <mesh ref={meshRef} scale={0.8 + progress}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={palette.secondary} flatShading />
    </mesh>
  );
}

type ProgressSceneProps = {
  // How far the crystal has grown, from 0 to 1.
  progress: number;
  // "demand" while the scene is out of view: it then draws only when the crystal changes.
  frameloop: NonNullable<CanvasProps["frameloop"]>;
  // Called once the canvas is set up and about to draw.
  onReady: () => void;
};

export function ProgressScene({ progress, frameloop, onReady }: ProgressSceneProps) {
  const dayRef = useDayRef();

  return (
    <Canvas camera={{ position: [0, 0, 5] }} frameloop={frameloop} onCreated={onReady}>
      <DayEasing dayRef={dayRef} />
      <SceneLights
        dayRef={dayRef}
        ambient={0.5}
        sun={2.5}
        sunPositions={{ night: [2, 3, 4], day: [4, 1.5, 3] }}
      />
      <ProgressCrystal progress={progress} />
    </Canvas>
  );
}

"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { type RefObject, useMemo, useRef } from "react";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { HeroLights } from "@/components/three/hero-lights";
import { type HeroClock, Island } from "@/components/three/island";
import { SceneKit } from "@/components/three/kit/scene-kit";
import { Lifecycle } from "@/components/three/lifecycle";
import type { Slot } from "@/lib/hero/layout";
import type { LandmarkId } from "@/lib/landmarks/tones";

// A tab that comes back, or a slow frame, moves the island by no more than this.
const LONGEST_FRAME = 0.1;

function Clock({ clockRef, isStill }: { clockRef: RefObject<HeroClock>; isStill: boolean }) {
  // Before everything else of the frame, so that all of it has one time.
  useFrame((_, delta) => {
    const step = isStill ? 0 : Math.min(delta, LONGEST_FRAME);
    clockRef.current.seconds += step;
    clockRef.current.step = step;
  }, -2);

  return null;
}

type GamePreviewProps = {
  island: LandmarkId;
  isActive: boolean;
  isStill: boolean;
  // Whether the pointer rests on the card: the island then turns faster. Read every frame.
  hoveredRef: RefObject<LandmarkId | null>;
  onReady: () => void;
  onFail: () => void;
};

// A card's live picture: the game's island, turning. It draws only while the card is on screen.
export default function GamePreview({
  island,
  isActive,
  isStill,
  hoveredRef,
  onReady,
  onFail,
}: GamePreviewProps) {
  const dayRef = useDayRef();
  const clockRef = useRef<HeroClock>({ seconds: 0, step: 0 });
  const slot = useMemo<Slot>(
    () => ({ id: island, index: 0, position: [0, 0, 0], row: 0 }),
    [island],
  );

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop={isActive && !isStill ? "always" : "demand"}
      camera={{ fov: 28, near: 1, far: 20, position: [0, 2.6, 8.1] }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0.3, 0);
      }}
      style={{ pointerEvents: "none" }}
    >
      <Clock clockRef={clockRef} isStill={isStill} />
      <DayEasing dayRef={dayRef} />
      <SceneKit dayRef={dayRef}>
        <HeroLights dayRef={dayRef} />
        <Island slot={slot} clockRef={clockRef} hoveredRef={hoveredRef} />
      </SceneKit>
      <Lifecycle isComplete onReady={onReady} onFail={onFail} />
    </Canvas>
  );
}

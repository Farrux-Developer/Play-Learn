"use client";

import { PerformanceMonitor, Sparkles, Stars } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type Group, PerspectiveCamera } from "three";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { HeroLights } from "@/components/three/hero-lights";
import { HeroRete } from "@/components/three/hero-rete";
import { type HeroClock, Island } from "@/components/three/island";
import { SceneKit } from "@/components/three/kit/scene-kit";
import { Lifecycle } from "@/components/three/lifecycle";
import { islandColors } from "@/lib/design-tokens";
import { type Carousel, type CarouselInput, placeAt, stepCarousel } from "@/lib/hero/wheel";
import type { Slot } from "@/lib/hero/layout";
import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";

// The longest frame anything moves by.
const MAX_FRAME = 0.1;
const DPR_MAX = 1.5;
const SLOW_DPR = 0.85;
const heroFrameRates = (): [number, number] => [34, 70];

export type HomeWorldsSceneProps = {
  isActive: boolean;
  isVisible: boolean;
  onReady: () => void;
  onFail: () => void;
  // The wheel's numbers and what the visitor does to it, shared with the page's controls.
  carouselRef: RefObject<Carousel>;
  inputRef: RefObject<CarouselInput>;
  // An island pressed, or the pointer coming to rest on one or leaving it.
  onPick: (id: LandmarkId) => void;
  onHover: (id: LandmarkId | null) => void;
  // True right after a drag, so that letting go is not read as a press.
  wasDraggedRef: RefObject<boolean>;
};

// Each island stands at the middle of its own group, which the wheel moves.
const centred = (id: LandmarkId, index: number): Slot => ({
  id,
  index,
  position: [0, 0, 0],
});

// Stands the camera back far enough for the whole wheel, and further on a tall stage.
function aim(camera: PerspectiveCamera, width: number, height: number) {
  const aspect = width / Math.max(1, height);
  const distance = 21.5 / Math.min(1, aspect);
  camera.fov = 34;
  camera.aspect = aspect;
  camera.position.set(0, distance * 0.32, distance);
  camera.lookAt(0, 0.4, 0);
  camera.updateProjectionMatrix();
}

function CameraRig() {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useLayoutEffect(() => {
    if (camera instanceof PerspectiveCamera) aim(camera, size.width, size.height);
  }, [camera, size]);

  return null;
}

// Moves the wheel once a frame, and keeps the scene's clock for the islands' turning parts.
function Driver({
  carouselRef,
  inputRef,
  clockRef,
  isRunning,
}: {
  carouselRef: RefObject<Carousel>;
  inputRef: RefObject<CarouselInput>;
  clockRef: RefObject<HeroClock>;
  isRunning: boolean;
}) {
  useFrame((_, delta) => {
    const step = isRunning ? Math.min(delta, MAX_FRAME) : 0;
    clockRef.current.seconds += step;
    clockRef.current.step = step;
    stepCarousel(carouselRef.current, step, inputRef.current);
  }, -2);

  return null;
}

type SpokeProps = {
  id: LandmarkId;
  index: number;
  carouselRef: RefObject<Carousel>;
  clockRef: RefObject<HeroClock>;
  hoveredRef: RefObject<LandmarkId | null>;
  onPick: (id: LandmarkId) => void;
  onHover: (id: LandmarkId | null) => void;
  wasDraggedRef: RefObject<boolean>;
};

// One island on the wheel: its place and size follow the carousel each frame; dust in its world's
// colour drifts round it; an invisible column round it takes the pointer.
function Spoke({
  id,
  index,
  carouselRef,
  clockRef,
  hoveredRef,
  onPick,
  onHover,
  wasDraggedRef,
}: SpokeProps) {
  const groupRef = useRef<Group>(null);
  const slot = useMemo(() => centred(id, index), [id, index]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const { position, scale } = placeAt(carouselRef.current, index);
    group.position.set(...position);
    group.scale.setScalar(scale);
  });

  const press = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (wasDraggedRef.current) return;
    onPick(id);
  };

  return (
    <group ref={groupRef}>
      <Island slot={slot} clockRef={clockRef} hoveredRef={hoveredRef} />
      <Sparkles
        color={islandColors[id].top}
        position={[0, 1.4, 0]}
        count={18}
        scale={[3.6, 3.4, 3.6]}
        size={3}
        speed={0.4}
        opacity={0.9}
      />
      <mesh
        position={[0, 0.6, 0]}
        onClick={press}
        onPointerOver={(event) => {
          event.stopPropagation();
          onHover(id);
        }}
        onPointerOut={() => {
          onHover(null);
        }}
      >
        <cylinderGeometry args={[1.9, 1.9, 5, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

// The home page's wheel of the four worlds (lib/hero/wheel.ts): it turns by itself, slows under
// the pointer, turns by hand, and brings a pressed island to the front, larger, while the others
// step back. The page draws the panel and the buttons; this is only what is seen.
export function HomeWorldsScene({
  isActive,
  isVisible,
  onReady,
  onFail,
  carouselRef,
  inputRef,
  onPick,
  onHover,
  wasDraggedRef,
}: HomeWorldsSceneProps) {
  const clockRef = useRef<HeroClock>({ seconds: 0, step: 0 });
  const hoveredRef = useRef<LandmarkId | null>(null);
  const dayRef = useDayRef();
  const [built, setBuilt] = useState(0);
  const [isRenderingAtLowerResolution, setLowerResolution] = useState(false);

  // One island's geometry per animation frame, so that building them never holds up the page.
  useEffect(() => {
    if (built >= landmarkIds.length) return;
    const frame = requestAnimationFrame(() => {
      setBuilt(built + 1);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [built]);

  const hover = (id: LandmarkId | null) => {
    hoveredRef.current = id;
    onHover(id);
  };

  return (
    <Canvas
      flat
      dpr={isRenderingAtLowerResolution ? SLOW_DPR : [1, DPR_MAX]}
      frameloop={isActive ? "always" : "demand"}
      camera={{ fov: 34, near: 0.5, far: 200, position: [0, 5, 17] }}
    >
      {isActive && isVisible && !isRenderingAtLowerResolution && (
        <PerformanceMonitor
          bounds={heroFrameRates}
          onDecline={() => {
            setLowerResolution(true);
          }}
        />
      )}
      <Driver
        carouselRef={carouselRef}
        inputRef={inputRef}
        clockRef={clockRef}
        isRunning={isVisible}
      />
      <CameraRig />
      <DayEasing dayRef={dayRef} />
      <SceneKit dayRef={dayRef}>
        <HeroLights dayRef={dayRef} />
        {/* The ring the four stand on, turning under them: the wide arrangement's, as large as the wheel. */}
        <HeroRete arrangement="wide" carouselRef={carouselRef} />
        {landmarkIds.slice(0, built).map((id, index) => (
          <Spoke
            key={id}
            id={id}
            index={index}
            carouselRef={carouselRef}
            clockRef={clockRef}
            hoveredRef={hoveredRef}
            onPick={onPick}
            onHover={hover}
            wasDraggedRef={wasDraggedRef}
          />
        ))}
      </SceneKit>
      <Stars radius={60} depth={30} count={1200} factor={3} saturation={0} fade speed={0.5} />
      <Lifecycle isComplete={built >= landmarkIds.length} onReady={onReady} onFail={onFail} />
    </Canvas>
  );
}

"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { type Group, PerspectiveCamera } from "three";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { HeroRete, ShadowDiscs } from "@/components/three/hero-rete";
import { type HeroClock, Island } from "@/components/three/island";
import { HeroLights } from "@/components/three/hero-lights";
import { Lifecycle } from "@/components/three/lifecycle";
import { SceneKit } from "@/components/three/kit/scene-kit";
import { useMediaQuery } from "@/hooks/use-media-query";
import { type Carousel, type CarouselInput, placeAt, stepCarousel } from "@/lib/hero/carousel";
import { type Arrangement, arrangements, type Slot, TALL_QUERY } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { type HeroCamera, heroCamera, type PageBox, stageViewOffset } from "@/lib/hero/view";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";

// The canvas fades in over this long (the wrapper's `duration-600`), and nothing turns until it
// has, so that it matches the still underneath; then only the turning begins.
const FADE_SECONDS = 0.6;

// The pixel ratio reaches 1.5 at most, and drops to 1 for good once the frame rate is low.
const DPR = { max: 1.5, low: 1 } as const;

// What drei's PerformanceMonitor counts as slow and as fast. It measures a little high (it counts
// the frames of a sample over one interval fewer), so a steady 60 Hz reads as 64: under 55, or
// 90% of the screen's rate if that is lower, is slow, about 52 frames a second in fact. Nothing is
// fast: an incline would only count toward its fallback, and the pixel ratio never climbs back,
// so that a machine on the edge does not flicker between the two.
const performanceBounds = (refreshRate: number): [number, number] => [
  Math.min(55, refreshRate * 0.9),
  Number.POSITIVE_INFINITY,
];

export type IslandsSceneProps = {
  // The box the still is drawn in: the scene frames its camera on it.
  stageRef: RefObject<HTMLElement | null>;
  // On screen in a visible tab: render every frame. Otherwise only when something changes.
  isActive: boolean;
  // Whether the canvas has taken over from the still.
  isVisible: boolean;
  onReady: () => void;
  onFail: () => void;
  // The island whose name a fine pointer rests on: it turns quickly and its trim brightens.
  hoveredRef: RefObject<LandmarkId | null>;
  // The carousel and what the visitor asks of it (lib/hero/carousel.ts). The scene steps it.
  carouselRef: RefObject<Carousel>;
  inputRef: RefObject<CarouselInput>;
  // The visitor goes in: the camera flies to the chosen island.
  isEntering: boolean;
  // After each step, so that the names follow their islands.
  onStep: () => void;
};

// Counts the seconds of motion that everything in the scene follows. It starts once the canvas has
// faded in, and stands still under reduced motion.
function MotionClock({
  clockRef,
  carouselRef,
  inputRef,
  isRunning,
  onStep,
}: Pick<IslandsSceneProps, "carouselRef" | "inputRef" | "onStep"> & {
  clockRef: RefObject<HeroClock>;
  isRunning: boolean;
}) {
  const fadedRef = useRef(0);

  // Before every other frame callback (DayEasing is -1), so that the whole frame has one time.
  useFrame((_, delta) => {
    const clock = clockRef.current;
    const seconds = isRunning ? Math.min(delta, MAX_FRAME_SECONDS) : 0;
    if (fadedRef.current < FADE_SECONDS) {
      fadedRef.current += seconds;
      clock.step = 0;

      return;
    }
    clock.seconds += seconds;
    clock.step = seconds;
    stepCarousel(carouselRef.current, seconds, inputRef.current);
    onStep();
  }, -2);

  return null;
}

function boxOf(element: Element): PageBox {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { left, top, width, height };
}

// Sets the camera to see the stage as the still does, over a canvas that is the stage or larger.
function aimCamera(camera: PerspectiveCamera, view: HeroCamera, canvas: PageBox, stage: PageBox) {
  camera.fov = view.fov;
  camera.aspect = view.aspect;
  camera.near = view.near;
  camera.far = view.far;
  camera.position.set(...view.position);
  camera.lookAt(...view.target);
  const offset = stageViewOffset(canvas, stage);
  camera.setViewOffset(
    offset.fullWidth,
    offset.fullHeight,
    offset.x,
    offset.y,
    offset.width,
    offset.height,
  );
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

// How far the camera flies in on an island that a visitor enters, and how long it takes.
const FLIGHT = { zoom: 5, seconds: 0.75 } as const;

// The hero's camera (lib/hero/view.ts) for the arrangement and the stage's shape, kept in step
// with the stage's box. It never follows the pointer; it flies in when the visitor enters a game.
function CameraRig({
  arrangement,
  stageRef,
  isEntering,
}: {
  arrangement: Arrangement;
  stageRef: RefObject<HTMLElement | null>;
  isEntering: boolean;
}) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;

    const frame = () => {
      const canvasBox = boxOf(canvas);
      const stageElement = stageRef.current;
      const stageBox = stageElement ? boxOf(stageElement) : canvasBox;
      // A stage with no size yet is framed as the canvas.
      const stage = stageBox.width > 0 && stageBox.height > 0 ? stageBox : canvasBox;
      if (stage.width === 0 || stage.height === 0) return;

      aimCamera(camera, heroCamera(arrangement, stage.width / stage.height), canvasBox, stage);
      invalidate();
    };
    frame();

    const observer = new ResizeObserver(frame);
    observer.observe(canvas);
    if (stageRef.current) observer.observe(stageRef.current);

    return () => {
      observer.disconnect();
    };
  }, [camera, canvas, size, stageRef, arrangement, invalidate]);

  const flownRef = useRef(0);
  useFrame((state, delta) => {
    const flown = isEntering ? Math.min(1, flownRef.current + delta / FLIGHT.seconds) : 0;
    if (flown === flownRef.current) return;
    flownRef.current = flown;
    // Slow to leave, then ever quicker: the page covers the last of it.
    state.camera.zoom = 1 + (FLIGHT.zoom - 1) * flown ** 2.4;
    state.camera.updateProjectionMatrix();
  });

  return null;
}

const ORIGIN: Slot["position"] = [0, 0, 0];

type WorldProps = {
  arrangement: Arrangement;
  clockRef: RefObject<HeroClock>;
  carouselRef: RefObject<Carousel>;
  hoveredRef: RefObject<LandmarkId | null>;
  stillRef: RefObject<LandmarkId | null>;
};

// One island where the carousel puts it, which turns and bobs about that place.
function Seat({ slot, arrangement, carouselRef, ...island }: WorldProps & { slot: Slot }) {
  const groupRef = useRef<Group>(null);
  const seated = useMemo<Slot>(() => ({ ...slot, position: ORIGIN }), [slot]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const { position, scale } = placeAt(arrangement, carouselRef.current, slot.index);
    group.position.set(...position);
    group.scale.setScalar(scale);
  });

  return (
    <group ref={groupRef} position={slot.position}>
      <Island slot={seated} {...island} />
    </group>
  );
}

// What the hero shows: the carousel's ring with its girih disc, the shadow discs, and the first
// `built` of the four landmarks.
function World({
  built,
  dayRef,
  ...world
}: WorldProps & { built: number; dayRef: RefObject<number> }) {
  const { arrangement, carouselRef } = world;
  const slots = arrangements[arrangement].slots.slice(0, built);

  return (
    <SceneKit dayRef={dayRef}>
      <HeroLights dayRef={dayRef} />
      <HeroRete key={arrangement} arrangement={arrangement} carouselRef={carouselRef} />
      <ShadowDiscs arrangement={arrangement} carouselRef={carouselRef} dayRef={dayRef} />
      {slots.map((slot) => (
        <Seat key={slot.id} slot={slot} {...world} />
      ))}
    </SceneKit>
  );
}

const restingView = heroCamera("wide", 2);

const ISLANDS = arrangements.wide.slots.length;

// Builds the islands one per animation frame rather than all at once: each landmark's geometry
// takes a few dozen milliseconds to make, and four in one task would hold up the page. The canvas
// stays hidden until all of them are in.
function useBuiltIslands(): number {
  const [built, setBuilt] = useState(0);

  useEffect(() => {
    if (built >= ISLANDS) return;
    const frame = requestAnimationFrame(() => {
      setBuilt(built + 1);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [built]);

  return built;
}

export function IslandsScene({
  stageRef,
  isActive,
  isVisible,
  onReady,
  onFail,
  hoveredRef,
  carouselRef,
  inputRef,
  isEntering,
  onStep,
}: IslandsSceneProps) {
  const clockRef = useRef<HeroClock>({ seconds: 0, step: 0 });
  const dayRef = useDayRef();
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  // The same question the CSS asks to show the tall still and its names.
  const arrangement: Arrangement = useMediaQuery(TALL_QUERY) ? "tall" : "wide";
  const built = useBuiltIslands();
  // The chosen island, as the islands read it every frame.
  const stillRef = useMemo<RefObject<LandmarkId | null>>(
    () => ({
      get current() {
        return inputRef.current.chosen;
      },
    }),
    [inputRef],
  );
  const [maxDpr, setMaxDpr] = useState<number>(DPR.max);
  const lowerResolution = () => {
    setMaxDpr(DPR.low);
  };

  return (
    <div
      aria-hidden="true"
      // Which arrangement the scene draws, for the browser tests.
      data-arrangement={arrangement}
      className={cn(
        "pointer-events-none absolute inset-0 motion-safe:transition-opacity motion-safe:duration-600",
        isVisible ? "opacity-100" : "opacity-0",
      )}
    >
      <Canvas
        // No tone mapping: the colours match the still's.
        flat
        dpr={[1, maxDpr]}
        frameloop={isActive ? "always" : "demand"}
        // `manual`: CameraRig frames the view, so React Three Fiber must not.
        camera={{
          fov: restingView.fov,
          near: restingView.near,
          far: restingView.far,
          position: [...restingView.position],
          manual: true,
        }}
        style={{ pointerEvents: "none" }}
      >
        {/* The clock comes first, so that each frame moves everything by the same time. */}
        <MotionClock
          clockRef={clockRef}
          carouselRef={carouselRef}
          inputRef={inputRef}
          isRunning={isVisible && !prefersStillness}
          onStep={onStep}
        />
        <CameraRig arrangement={arrangement} stageRef={stageRef} isEntering={isEntering} />
        {/* The day moves toward the page's theme in place: the scene is never rebuilt. */}
        <DayEasing dayRef={dayRef} />
        <World
          arrangement={arrangement}
          built={built}
          clockRef={clockRef}
          carouselRef={carouselRef}
          dayRef={dayRef}
          hoveredRef={hoveredRef}
          stillRef={stillRef}
        />
        <Lifecycle isComplete={built >= ISLANDS} onReady={onReady} onFail={onFail} />
        {/* Mounted only while rendering every frame, and only once the islands are built and on
            screen, so that neither a pause nor the frames that build them count as slow. */}
        {isActive && isVisible && maxDpr > DPR.low && (
          <PerformanceMonitor bounds={performanceBounds} onDecline={lowerResolution} />
        )}
      </Canvas>
    </div>
  );
}

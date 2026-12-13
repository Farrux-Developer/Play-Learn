"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type DirectionalLight, type HemisphereLight, PerspectiveCamera } from "three";
import { DayEasing, useDayRef, useLook } from "@/components/three/atmosphere";
import { HeroRete, ShadowDiscs } from "@/components/three/hero-rete";
import { type HeroClock, Island } from "@/components/three/island";
import { SceneKit } from "@/components/three/kit/scene-kit";
import { useMediaQuery } from "@/hooks/use-media-query";
import { type Arrangement, arrangements, GRID_QUERY } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import {
  type HeroCamera,
  heroCamera,
  heroLights,
  type PageBox,
  stageViewOffset,
} from "@/lib/hero/view";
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
  hoveredRef?: RefObject<LandmarkId | null>;
};

// Counts the seconds of motion that everything in the scene follows. It starts once the canvas has
// faded in, and stands still under reduced motion.
function MotionClock({
  clockRef,
  isRunning,
}: {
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
  }, -2);

  return null;
}

// Reports the first frame on screen with every island built, and the loss of the WebGL context.
function Lifecycle({
  isComplete,
  onReady,
  onFail,
}: Pick<IslandsSceneProps, "onReady" | "onFail"> & { isComplete: boolean }) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const framesRef = useRef(0);

  // A paused scene draws only when asked: ask for the frames that report it ready.
  useEffect(() => {
    if (isComplete) invalidate();
  }, [isComplete, invalidate]);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
    };
  }, [canvas, onFail]);

  useFrame(() => {
    if (!isComplete) return;
    framesRef.current += 1;
    // When the second frame starts, the first one is on screen.
    if (framesRef.current === 1) invalidate();
    if (framesRef.current === 2) onReady();
  });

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

// The hero's camera (lib/hero/view.ts) for the arrangement and the stage's shape, kept in step
// with the stage's box. It never follows the pointer.
function CameraRig({
  arrangement,
  stageRef,
}: {
  arrangement: Arrangement;
  stageRef: RefObject<HTMLElement | null>;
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

  return null;
}

function lightUp(hemisphere: HemisphereLight | null, key: DirectionalLight | null, day: number) {
  const lights = heroLights(day);
  // Intensity 1: the colours already carry it, in linear light.
  if (hemisphere) {
    hemisphere.color.setRGB(...lights.sky);
    hemisphere.groundColor.setRGB(...lights.ground);
  }
  if (key) {
    key.color.setRGB(...lights.key);
    key.position.set(...lights.from);
  }
}

// A hemisphere light and one key light, following the Koshin looks. No real-time shadows: the
// soft discs under the islands are their shadows.
function HeroLights({ dayRef }: { dayRef: RefObject<number> }) {
  const hemisphereRef = useRef<HemisphereLight>(null);
  const keyRef = useRef<DirectionalLight>(null);

  useLook(dayRef, (_, day) => {
    lightUp(hemisphereRef.current, keyRef.current, day);
  });

  return (
    <>
      <hemisphereLight ref={hemisphereRef} intensity={1} />
      <directionalLight ref={keyRef} intensity={1} />
    </>
  );
}

const nobody: RefObject<LandmarkId | null> = { current: null };

// What the hero shows: the rete (one, or one per row of the grid) with its girih disc, the shadow
// discs, and the first `built` of the four landmarks.
function World({
  arrangement,
  built,
  clockRef,
  dayRef,
  hoveredRef,
}: {
  arrangement: Arrangement;
  built: number;
  clockRef: RefObject<HeroClock>;
  dayRef: RefObject<number>;
  hoveredRef: RefObject<LandmarkId | null>;
}) {
  const { retes } = arrangements[arrangement];
  const slots = arrangements[arrangement].slots.slice(0, built);

  return (
    <SceneKit dayRef={dayRef}>
      <HeroLights dayRef={dayRef} />
      {retes.map((rete, index) => (
        <HeroRete key={`${arrangement}-${String(index)}`} rete={rete} clockRef={clockRef} />
      ))}
      <ShadowDiscs arrangement={arrangement} dayRef={dayRef} />
      {slots.map((slot) => (
        <Island key={slot.id} slot={slot} clockRef={clockRef} hoveredRef={hoveredRef} />
      ))}
    </SceneKit>
  );
}

const restingView = heroCamera("arc", 2.2);

const ISLANDS = arrangements.arc.slots.length;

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
  hoveredRef = nobody,
}: IslandsSceneProps) {
  const clockRef = useRef<HeroClock>({ seconds: 0, step: 0 });
  const dayRef = useDayRef();
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  // The same question the CSS asks to show the grid's still and names.
  const arrangement: Arrangement = useMediaQuery(GRID_QUERY) ? "grid" : "arc";
  const built = useBuiltIslands();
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
        <MotionClock clockRef={clockRef} isRunning={isVisible && !prefersStillness} />
        <CameraRig arrangement={arrangement} stageRef={stageRef} />
        {/* The day moves toward the page's theme in place: the scene is never rebuilt. */}
        <DayEasing dayRef={dayRef} />
        <World
          arrangement={arrangement}
          built={built}
          clockRef={clockRef}
          dayRef={dayRef}
          hoveredRef={hoveredRef}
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

"use client";

import { PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { DataTexture, LinearFilter, RGBAFormat } from "three";
import { heroGrid } from "@/components/hero/hero-grid";
import { Clouds, DayEasing, SceneLights, Stars, useDayRef } from "@/components/three/atmosphere";
import { GlowPath } from "@/components/three/glow-path";
import { Island } from "@/components/three/island";
import { StageRig } from "@/components/three/stage-rig";
import { directionIds } from "@/lib/content";
import { neutrals } from "@/lib/design-tokens";
import { CAMERA } from "@/lib/hero/camera";
import { createGlowPixels } from "@/lib/hero/glow";
import { islandLayouts, LIGHT, pathLinks, STAGE, SUNSET_POSITION } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { cn } from "@/lib/utils";

// The canvas fades in over this long (see the wrapper's class), and nothing moves until it has,
// so that it matches the illustration underneath.
const FADE_SECONDS = 0.7;
const GLOW_PIXELS = 64;

export type IslandsSceneProps = {
  // The box of the illustration, which holds the labels.
  stageRef: RefObject<HTMLElement | null>;
  // On screen in a visible tab: render every frame. Otherwise only when something changes.
  isActive: boolean;
  // Whether the canvas has taken over from the illustration.
  isVisible: boolean;
  onReady: () => void;
  onFail: () => void;
};

// Counts the seconds of motion that everything in the scene follows.
function MotionClock({ clockRef, isRunning }: { clockRef: RefObject<number>; isRunning: boolean }) {
  const fadedRef = useRef(0);

  useFrame((_, delta) => {
    if (!isRunning) return;

    const seconds = Math.min(delta, MAX_FRAME_SECONDS);
    if (fadedRef.current < FADE_SECONDS) fadedRef.current += seconds;
    else clockRef.current += seconds;
  });

  return null;
}

// Reports the first frame on screen, and the loss of the WebGL context.
function Lifecycle({ onReady, onFail }: Pick<IslandsSceneProps, "onReady" | "onFail">) {
  const canvas = useThree((state) => state.gl.domElement);
  const framesRef = useRef(0);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
    };
  }, [canvas, onFail]);

  useFrame(() => {
    framesRef.current += 1;
    // When the second frame starts, the first one is on screen.
    if (framesRef.current === 2) onReady();
  });

  return null;
}

// What the hero shows: the sky behind the islands, the islands, and the paths between them. They
// all read the day from `dayRef`.
function World({
  clockRef,
  dayRef,
  stageWidth,
}: {
  clockRef: RefObject<number>;
  dayRef: RefObject<number>;
  stageWidth: number;
}) {
  // One glow texture, tinted by each island's sprite, the stars and the clouds.
  const glow = useMemo(() => {
    const texture = new DataTexture(
      createGlowPixels(GLOW_PIXELS),
      GLOW_PIXELS,
      GLOW_PIXELS,
      RGBAFormat,
    );
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;

    return texture;
  }, []);

  useEffect(
    () => () => {
      glow.dispose();
    },
    [glow],
  );

  return (
    <>
      <Stars dayRef={dayRef} glow={glow} />
      <Clouds dayRef={dayRef} glow={glow} />
      {directionIds.map((id) => (
        <Island
          key={id}
          layout={islandLayouts[id]}
          clockRef={clockRef}
          dayRef={dayRef}
          glow={glow}
        />
      ))}
      {pathLinks.map(([from, to]) => (
        <GlowPath
          key={`${from}-${to}`}
          from={from}
          to={to}
          stageWidth={stageWidth}
          dayRef={dayRef}
        />
      ))}
    </>
  );
}

export function IslandsScene({
  stageRef,
  isActive,
  isVisible,
  onReady,
  onFail,
}: IslandsSceneProps) {
  const clockRef = useRef(0);
  const dayRef = useDayRef();
  const [stageWidth, setStageWidth] = useState<number>(STAGE.width);
  // The pixel ratio may reach 2; it drops to 1 while the frame rate is low.
  const [maxDpr, setMaxDpr] = useState(2);
  const lowerResolution = () => {
    setMaxDpr(1);
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        heroGrid.canvas,
        "pointer-events-none transition-opacity duration-700",
        isVisible ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="absolute inset-0">
        <Canvas
          // No tone mapping: the colors match the illustration's.
          flat
          dpr={[1, maxDpr]}
          frameloop={isActive ? "always" : "demand"}
          // `manual`: StageRig frames the view, so React Three Fiber must not.
          camera={{ ...CAMERA, manual: true }}
          style={{ pointerEvents: "none" }}
        >
          {/* The clock comes first, so that each frame moves everything by the same time. */}
          <MotionClock clockRef={clockRef} isRunning={isVisible} />
          <StageRig clockRef={clockRef} stageRef={stageRef} onStageResize={setStageWidth} />
          {/* The day moves toward the page's theme in place: the scene is never rebuilt. */}
          <DayEasing dayRef={dayRef} />
          <SceneLights
            dayRef={dayRef}
            ambient={LIGHT.ambient}
            sun={LIGHT.sun}
            sunPositions={{ night: LIGHT.sunPosition, day: SUNSET_POSITION }}
          />
          <World clockRef={clockRef} dayRef={dayRef} stageWidth={stageWidth} />
          <Sparkles
            count={60}
            scale={[14, 7, 5]}
            size={2.5}
            speed={0.25}
            opacity={0.6}
            color={neutrals.foreground}
          />
          <Lifecycle onReady={onReady} onFail={onFail} />
          {/* Mounted only while rendering, so that a pause never counts as slow frames. */}
          {isActive && (
            <PerformanceMonitor
              flipflops={3}
              onDecline={lowerResolution}
              onFallback={lowerResolution}
              onIncline={() => {
                setMaxDpr(2);
              }}
            />
          )}
        </Canvas>
      </div>
    </div>
  );
}

"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import type { DirectionalLight, HemisphereLight } from "three";
import { DayEasing, useDaylight, useDayRef } from "@/components/three/atmosphere";
import { CameraRig } from "@/components/three/kit/camera-rig";
import { SceneKit } from "@/components/three/kit/scene-kit";
import { Lifecycle } from "@/components/three/lifecycle";
import { heroLights } from "@/lib/hero/view";
import type { Framing } from "@/lib/scene-kit/camera";

// How far from the middle of a game's world the sun's shadows reach, in the scene's units.
const REACH = 9;
// The sun stands this much further than the hero's, so that nothing is behind it.
const SUN_AWAY = 2.4;

// The hero's two lights over a game's world, and the sun's real shadow while the frame rate allows.
function StageLights({
  dayRef,
  hasShadows,
  reach,
  elevation,
}: {
  dayRef: RefObject<number>;
  hasShadows: boolean;
  reach: number;
  elevation: number | undefined;
}) {
  const skyRef = useRef<HemisphereLight>(null);
  const sunRef = useRef<DirectionalLight>(null);

  // A light of the learner's own: from the front, as high as they set it.
  useEffect(() => {
    if (elevation === undefined || !sunRef.current) return;
    const angle = (elevation * Math.PI) / 180;
    sunRef.current.position.set(3, Math.sin(angle) * 20, Math.cos(angle) * 20);
  }, [elevation]);

  useDaylight(dayRef, (_, day, light) => {
    const lights = heroLights(day, light);
    if (skyRef.current) {
      skyRef.current.color.setRGB(...lights.sky);
      skyRef.current.groundColor.setRGB(...lights.ground);
    }
    if (sunRef.current) {
      const [x, y, z] = lights.from;
      sunRef.current.color.setRGB(...lights.key);
      if (elevation !== undefined) return;
      // A low sun's shadows would cross the whole world: it never stands lower than this.
      sunRef.current.position.set(x * SUN_AWAY, Math.max(y, 5.5) * SUN_AWAY, z * SUN_AWAY);
    }
  });

  return (
    <>
      <hemisphereLight ref={skyRef} intensity={1} />
      <directionalLight
        ref={sunRef}
        intensity={1}
        castShadow={hasShadows}
        // A wider world needs a finer map, or its walls show the map's own steps.
        shadow-mapSize={reach > REACH ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0012}
        shadow-normalBias={0.04 * Math.max(1, reach / REACH)}
        shadow-radius={3}
      >
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 1, 60]} />
      </directionalLight>
    </>
  );
}

type GameStageProps = {
  frameloop: "always" | "demand";
  // Where the camera rests. A scene without it ("deep") gets a perspective camera that it moves
  // itself.
  framing?: Framing;
  lens?: "flat" | "deep";
  // Grows by one on every success: the camera circles the world once.
  circle?: number;
  // The sun's shadows, if the visitor has the effects on; they go first when the frame rate drops.
  hasEffects: boolean;
  // How far from the middle the shadows reach.
  reach?: number;
  // How high the key light stands, in degrees, where the learner sets it.
  elevation?: number;
  onReady: () => void;
  onFail: () => void;
  children: ReactNode;
};

// The canvas of a mission game's world (Neuro-Forest, Warehouse-Server, World Workshop): the kit's
// clay look, the hero's light, one camera that a drag turns and the wheel zooms, and a quality that
// falls by itself on a slow machine: the shadows first, then the pixels.
export function GameStage({
  frameloop,
  framing,
  lens = "flat",
  circle,
  hasEffects,
  reach = REACH,
  elevation,
  onReady,
  onFail,
  children,
}: GameStageProps) {
  const dayRef = useDayRef();
  const [quality, setQuality] = useState(2);
  const [isSettled, setSettled] = useState(false);

  // The frames in which the shaders compile say nothing about the machine.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(true);
    }, 2500);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <Canvas
      flat
      orthographic={lens === "flat"}
      shadows="percentage"
      dpr={quality > 0 ? [1, 1.5] : 1}
      frameloop={frameloop}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={
        lens === "flat"
          ? { position: [0, 12, 18], near: 1, far: 80, zoom: 40 }
          : { position: [0, 4, 30], near: 0.5, far: 200, fov: 28 }
      }
      style={{ touchAction: "pan-y" }}
    >
      {framing && <CameraRig framing={framing} circle={circle} />}
      <DayEasing dayRef={dayRef} />
      <SceneKit dayRef={dayRef}>
        <StageLights
          dayRef={dayRef}
          hasShadows={hasEffects && quality > 1}
          reach={reach}
          elevation={elevation}
        />
        {children}
      </SceneKit>
      <Lifecycle isComplete onReady={onReady} onFail={onFail} />
      {frameloop === "always" && isSettled && (
        <PerformanceMonitor
          bounds={() => [32, 70]}
          flipflops={2}
          onDecline={() => {
            setQuality((level) => Math.max(0, level - 1));
          }}
        />
      )}
    </Canvas>
  );
}

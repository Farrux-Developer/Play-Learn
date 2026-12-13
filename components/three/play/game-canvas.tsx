"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { DefaultLoadingManager, Vector3 } from "three";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { CameraRig } from "@/components/three/play/camera-rig";
import { Character } from "@/components/three/play/character";
import { type Engine, EngineContext } from "@/components/three/play/engine";
import { HintArrow } from "@/components/three/play/parts";
import { PlayEffects } from "@/components/three/play/play-effects";
import { Studio } from "@/components/three/play/studio";
import type { GameModule, PlayLevel } from "@/lib/play/module";
import { PHYSICS } from "@/lib/play/physics";
import { type PlaySettings, renderPlan, steadyRates } from "@/lib/play/settings";
import { restingArm } from "@/lib/play/spring-arm";
import { usePlaySession } from "@/store/play-session-store";

// Frames drawn before the loading bar gives way: the first ones compile the shaders.
const WARM_UP = 4;

// Says that the level is on the screen. It is inside the physics' Suspense, so it mounts once
// Rapier's WebAssembly is there.
function Ready() {
  const frames = useRef(0);

  useEffect(() => {
    usePlaySession.getState().loaded(0.8);
  }, []);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === WARM_UP) usePlaySession.getState().ready();
  });

  return null;
}

// Tells the shell when the graphics card drops the picture. It stops listening before the canvas
// goes: React Three Fiber then drops the context itself, which is no problem to report.
function LossWatch({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [gl, onLost]);

  return null;
}

// The arrow of the tutorial step the learner is on.
function TutorialArrow({ level }: { level: PlayLevel }) {
  const at = usePlaySession((state) => level.tutorial.at(state.hints)?.at);

  return at ? <HintArrow at={at} /> : null;
}

type GameCanvasProps = {
  module: GameModule;
  level: PlayLevel;
  settings: PlaySettings;
  isStill: boolean;
  onLost: () => void;
};

// One running level: the canvas, the world and its physics, the character, the camera, the light
// and the effects. The shell (components/play/game-shell.tsx) mounts it anew for every start, so a
// restart begins from nothing, and taking it away frees everything it held.
export default function GameCanvas({ module, level, settings, isStill, onLost }: GameCanvasProps) {
  const phase = usePlaySession((state) => state.phase);
  const autoTier = usePlaySession((state) => state.tier);
  const retune = usePlaySession((state) => state.retune);
  const dayRef = useDayRef();
  const isRunning = phase === "playing" || phase === "loading";
  const tier = settings.quality === "auto" ? autoTier : settings.quality;
  const plan = useMemo(() => renderPlan(settings, tier), [settings, tier]);
  const { Scene } = module;

  // What moves is made once for the level, and changes in place from then on.
  const moving = useMemo(
    () => ({
      actor: { position: new Vector3(...level.start), pace: 0, floor: 0 },
      arm: restingArm(level.yaw ?? 0),
    }),
    [level],
  );
  const engine = useMemo<Engine>(
    () => ({
      ...moving,
      settings,
      isStill,
      signal: (name) => {
        usePlaySession.getState().did({ signal: name }, level.tutorial);
      },
      complete: () => {
        if (usePlaySession.getState().phase !== "playing") return;
        usePlaySession.getState().finish();
        module.onLevelComplete(level.id);
      },
    }),
    [moving, settings, isStill, level, module],
  );

  useEffect(() => {
    const { loaded } = usePlaySession.getState();
    loaded(0.5);
    // A game with models or textures fills the bar's middle as they arrive.
    const before = DefaultLoadingManager.onProgress;
    DefaultLoadingManager.onProgress = (_, done, total) => {
      loaded(0.5 + (0.3 * done) / total);
    };

    return () => {
      DefaultLoadingManager.onProgress = before;
    };
  }, []);

  return (
    <Canvas
      shadows="variance"
      dpr={[1, plan.dpr]}
      frameloop={isRunning ? "always" : "demand"}
      camera={{ fov: 46, near: 0.1, far: plan.far, position: [0, 6, 10] }}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
    >
      <EngineContext value={engine}>
        {settings.quality === "auto" && phase === "playing" && (
          <PerformanceMonitor
            key={tier}
            bounds={steadyRates}
            onDecline={() => {
              retune(-1);
            }}
            onIncline={() => {
              retune(1);
            }}
          />
        )}
        <LossWatch onLost={onLost} />
        <DayEasing dayRef={dayRef} />
        <Studio dayRef={dayRef} plan={plan} />
        <Suspense fallback={null}>
          <Physics
            gravity={[0, -settings.tuning.gravity, 0]}
            timeStep={PHYSICS.step}
            interpolate
            paused={!isRunning}
            maxCcdSubsteps={PHYSICS.ccdSubsteps}
            colliders={false}
            updatePriority={-2}
          >
            <Scene level={level} />
            <Character level={level} />
            <CameraRig level={level} far={plan.far} />
            <TutorialArrow level={level} />
            <Ready />
          </Physics>
        </Suspense>
        <PlayEffects plan={plan} />
      </EngineContext>
    </Canvas>
  );
}

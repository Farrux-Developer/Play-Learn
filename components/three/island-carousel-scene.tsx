"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import type { AmbientLight, DirectionalLight, Group, SpriteMaterial } from "three";
import { DayEasing, useDayRef, useGlowTexture, useLook } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { IslandPreview } from "@/components/three/code-islands/previews";
import { ToonContext, useToonRamp } from "@/components/three/code-islands/toon";
import { islandColors } from "@/lib/design-tokens";
import type { IslandSlug } from "@/lib/game/islands";
import { type Motion, offsetOf, slideLook } from "@/lib/game/carousel";
import { glowAt } from "@/lib/theme/atmosphere";

// The bloom brings `postprocessing` with it: it loads only once the scene runs with effects on.
const Bloom = lazy(() =>
  import("@/components/three/code-islands/bloom").then((mod) => ({ default: mod.Bloom })),
);

// How far the island's top tilts toward the camera, and how fast the island in the centre turns.
const TILT = 0.38;
const SPIN = 0.35;
// The flight into the island on "Play", then a moment while the view fades to the sky.
const FLIGHT_SECONDS = 0.9;
const HANDOVER_SECONDS = 1;
// Pixel ratios from the lowest quality to the highest; bloom only at the highest.
const QUALITY_DPR: readonly (number | [number, number])[] = [1, 1.5, [1, 2]];

// Where the still pictures put an island (components/game/island-carousel.tsx): a slide 58% of the
// carousel wide, at most 18rem, with 0.5rem of padding, and a picture of 200 by 160 units fitted
// inside it. One unit of the scene is one unit of the picture, so the canvas takes over from the
// pictures without a jump. The top of the island is 12 units under the picture's middle.
function pictureUnit(width: number, height: number): number {
  const slide = Math.min(width * 0.58, 288) - 16;

  return Math.max(Math.min(slide / 200, (height - 16) / 160), 0.01);
}
const TOP_BELOW_MIDDLE = 12;

type Flight = { seconds: number; progress: number; isDone: boolean };

function eased(t: number): number {
  return t * t * (3 - 2 * t);
}

// The camera: fitted to the pictures' scale, and on "Play" flying into the island in the centre.
function Rig({
  flight,
  isFlying,
  onFlown,
}: {
  flight: RefObject<Flight>;
  isFlying: boolean;
  onFlown: () => void;
}) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  useFrame((_, delta) => {
    const current = flight.current;
    // A flight that ended without a game (the island failed to load) leaves the view as it was.
    if (!isFlying && current.seconds > 0) {
      assign(current, { seconds: 0, progress: 0, isDone: false });
    }
    if (isFlying && !current.isDone) {
      const seconds = current.seconds + Math.min(delta, 0.1);
      const isDone = seconds >= HANDOVER_SECONDS;
      assign(current, {
        seconds,
        progress: eased(Math.min(seconds / FLIGHT_SECONDS, 1)),
        isDone,
      });
      if (isDone) onFlown();
    }
    const lift = current.progress;
    const zoom = pictureUnit(size.width, size.height) * (1 + 6 * lift * lift);
    if (camera.zoom !== zoom) {
      assign(camera, { zoom });
      camera.position.setY(lift * 24);
      camera.updateProjectionMatrix();
    }
  }, -1);

  return null;
}

type CarouselIslandProps = {
  island: IslandSlug;
  slot: number;
  count: number;
  motion: RefObject<Motion>;
  flight: RefObject<Flight>;
  dayRef: RefObject<number>;
};

function CarouselIsland({ island, slot, count, motion, flight, dayRef }: CarouselIslandProps) {
  const size = useThree((state) => state.size);
  const glow = useGlowTexture();
  const place = useRef<Group>(null);
  const spin = useRef<Group>(null);
  const fullRef = useRef<Group>(null);
  const lowRef = useRef<Group>(null);
  const glowMaterial = useRef<SpriteMaterial>(null);
  const liveRef = useRef(true);
  const dim = useMemo(() => ({ value: 1 }), []);

  useFrame((_, delta) => {
    const offset = offsetOf(slot, motion.current.position, count);
    const look = slideLook(offset);
    const isCentre = Math.abs(offset) < 0.5;
    // On "Play", the other islands sink and fade while the camera flies into this one.
    const away = isCentre ? 0 : flight.current.progress;
    const unit = pictureUnit(size.width, size.height);
    const brightness = look.brightness * (1 - away);

    if (place.current) {
      place.current.position.set((look.x * size.width) / unit, -60 * away, -100 * Math.abs(offset));
      place.current.scale.setScalar(look.scale * (1 - 0.3 * away));
      place.current.rotation.set(0, look.turn, 0);
      assign(place.current, { visible: look.isVisible && brightness > 0.02 });
    }
    // The island in the centre shows its full version and turns; the others are still and low.
    liveRef.current = isCentre;
    if (fullRef.current) assign(fullRef.current, { visible: isCentre });
    if (lowRef.current) assign(lowRef.current, { visible: !isCentre });
    if (isCentre && spin.current) spin.current.rotation.y += Math.min(delta, 0.1) * SPIN;
    assign(dim, { value: brightness });
    if (glowMaterial.current) {
      assign(glowMaterial.current, { opacity: 0.55 * glowAt(dayRef.current) * brightness });
    }
  });

  return (
    <group ref={place}>
      <sprite position={[0, -TOP_BELOW_MIDDLE - 26, -60]} scale={[260, 130, 1]}>
        <spriteMaterial
          ref={glowMaterial}
          map={glow}
          color={islandColors[island].top}
          depthWrite={false}
        />
      </sprite>
      <group position-y={-TOP_BELOW_MIDDLE} rotation-x={TILT}>
        <group ref={spin}>
          <IslandPreview
            island={island}
            dim={dim}
            liveRef={liveRef}
            fullRef={fullRef}
            lowRef={lowRef}
          />
        </group>
      </group>
    </group>
  );
}

// White light in both themes, so the islands keep their tokens' colours, as the pictures do: the
// game's warm sunset would turn the purple island pink. Softer by day, when the toon materials are
// already mixed toward white and a strong light would wash them out.
const LIGHT = { night: { ambient: 1.1, sun: 2.2 }, day: { ambient: 0.6, sun: 1.3 } } as const;

function CarouselLights({ dayRef }: { dayRef: RefObject<number> }) {
  const ambient = useRef<AmbientLight>(null);
  const sun = useRef<DirectionalLight>(null);

  useLook(dayRef, (_, day) => {
    if (ambient.current) {
      assign(ambient.current, {
        intensity: LIGHT.night.ambient + (LIGHT.day.ambient - LIGHT.night.ambient) * day,
      });
    }
    if (sun.current) {
      assign(sun.current, { intensity: LIGHT.night.sun + (LIGHT.day.sun - LIGHT.night.sun) * day });
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={LIGHT.night.ambient} />
      <directionalLight ref={sun} position={[3, 8, 6]} intensity={LIGHT.night.sun} />
    </>
  );
}

// Reports the first frame on screen, and the loss of the WebGL context.
function Lifecycle({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  const frames = useRef(0);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
    };
  }, [canvas, onFail]);

  useFrame(() => {
    frames.current += 1;
    // When the second frame starts, the first one is on screen.
    if (frames.current === 2) onReady();
  });

  return null;
}

type IslandCarouselSceneProps = {
  islands: readonly IslandSlug[];
  // The carousel's position, which the pictures read too: the scene follows it every frame.
  motion: RefObject<Motion>;
  isActive: boolean;
  hasEffects: boolean;
  isFlying: boolean;
  onFlown: () => void;
  onReady: () => void;
  onFail: () => void;
};

// The four islands of the carousel on one canvas, one WebGL context for all of them.
export function IslandCarouselScene({
  islands,
  motion,
  isActive,
  hasEffects,
  isFlying,
  onFlown,
  onReady,
  onFail,
}: IslandCarouselSceneProps) {
  const dayRef = useDayRef();
  const ramp = useToonRamp();
  const toon = useMemo(() => ({ ramp, dayRef }), [ramp, dayRef]);
  const flight = useRef<Flight>({ seconds: 0, progress: 0, isDone: false });
  const [quality, setQuality] = useState(QUALITY_DPR.length - 1);

  return (
    <Canvas
      orthographic
      dpr={QUALITY_DPR[quality]}
      frameloop={isActive || isFlying ? "always" : "demand"}
      camera={{ position: [0, 0, 500], near: 1, far: 2000, zoom: 1 }}
      style={{ pointerEvents: "none" }}
    >
      <ToonContext value={toon}>
        <Rig flight={flight} isFlying={isFlying} onFlown={onFlown} />
        <DayEasing dayRef={dayRef} />
        <CarouselLights dayRef={dayRef} />
        {islands.map((island, slot) => (
          <CarouselIsland
            key={island}
            island={island}
            slot={slot}
            count={islands.length}
            motion={motion}
            flight={flight}
            dayRef={dayRef}
          />
        ))}
        <Lifecycle onReady={onReady} onFail={onFail} />
        {/* Mounted only while rendering, so that a pause never counts as slow frames. */}
        {isActive && (
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => {
              setQuality((current) => Math.max(current - 1, 0));
            }}
            onIncline={() => {
              setQuality((current) => Math.min(current + 1, QUALITY_DPR.length - 1));
            }}
            onFallback={() => {
              setQuality(0);
            }}
          />
        )}
        {hasEffects && quality === QUALITY_DPR.length - 1 && (
          <Suspense fallback={null}>
            <Bloom />
          </Suspense>
        )}
      </ToonContext>
    </Canvas>
  );
}

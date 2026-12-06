"use client";

import { PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  type Group,
  Line,
  Material,
  Mesh,
  MeshBasicMaterial,
  type SpriteMaterial,
  type Texture,
} from "three";
import {
  Clouds,
  DayEasing,
  SceneLights,
  SkyBackdrop,
  type SkyTint,
  Stars,
  useDayRef,
  useGlowTexture,
} from "@/components/three/atmosphere";
import { CarouselObject, isGlowData } from "@/components/three/carousel-objects";
import type { DirectionId } from "@/lib/content";
import { neutrals } from "@/lib/design-tokens";
import { CAMERA } from "@/lib/hero/camera";
import type { CarouselDriver } from "@/lib/hero/driver";
import { flightPose, recede, tintAt } from "@/lib/hero/flight";
import { createIslandGeometry } from "@/lib/hero/island-geometry";
import { GLOW, islandLayouts, LIGHT, RING, SUNSET_POSITION } from "@/lib/hero/layout";
import { bobOffset } from "@/lib/hero/motion";
import { slotAngle, slotPosition } from "@/lib/hero/ring";
import { glowAt } from "@/lib/theme/atmosphere";
import { cn } from "@/lib/utils";

export type CarouselSceneProps = {
  driver: CarouselDriver;
  ids: readonly DirectionId[];
  // On screen in a visible tab: render every frame. Otherwise only when something changes.
  isActive: boolean;
  // Whether the canvas has taken over from the CSS carousel.
  isVisible: boolean;
  // A phone or a tablet: fewer particles and fewer pixels.
  isCompact: boolean;
  onReady: () => void;
  onFail: () => void;
  // A click on the island in slot `index`.
  onOpen: (index: number) => void;
};

// How much brighter an island glows while the pointer rests on it, and how much it grows.
const HOVER = { glow: 1.45, scale: 1.08 } as const;

// Reports the first frame on screen, and the loss of the WebGL context.
function Lifecycle({ onReady, onFail }: Pick<CarouselSceneProps, "onReady" | "onFail">) {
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

// Moves the carousel on, first in every frame, so that the whole frame shows one moment; then puts
// the camera where the flight has it, and the sky's tint with it.
function Rig({
  driver,
  ids,
  tintRef,
}: {
  driver: CarouselDriver;
  ids: readonly DirectionId[];
  tintRef: RefObject<SkyTint | null>;
}) {
  useFrame((state) => {
    const canvas = state.gl.domElement;
    driver.tick(performance.now());
    const flight = driver.flight;
    const pose = flightPose(flight?.progress ?? 0, state.size.width / state.size.height);
    state.camera.position.set(...pose.position);
    state.camera.lookAt(...pose.target);

    const id = flight ? ids[flight.index] : undefined;
    tintRef.current = id
      ? { color: islandLayouts[id].color, amount: tintAt(flight?.progress ?? 0) }
      : null;
    canvas.style.cursor = driver.hovered === null || flight ? "" : "pointer";
    // How far the flight has gone, for tests.
    canvas.dataset.flight = (flight?.progress ?? 0).toFixed(2);
  }, -2);

  return null;
}

type IslandProps = {
  driver: CarouselDriver;
  id: DirectionId;
  index: number;
  dayRef: RefObject<number>;
  glow: Texture;
  onOpen: (index: number) => void;
};

// One island on the ring with its object: where the ring has turned it, floating, giving way when
// the flight goes to another, and glowing more under the pointer.
function CarouselIsland({ driver, id, index, dayRef, glow, onOpen }: IslandProps) {
  const layout = islandLayouts[id];
  const groupRef = useRef<Group>(null);
  const glowRef = useRef<SpriteMaterial>(null);
  const hoverRef = useRef(0);
  const rock = useMemo(() => createIslandGeometry(id), [id]);
  // Each material's own opacity, from before any flight faded it.
  const opacities = useMemo(() => new WeakMap<object, number>(), []);

  useEffect(
    () => () => {
      rock.dispose();
    },
    [rock],
  );

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const flight = driver.flight;
    const giveWay = flight && flight.index !== index ? recede(flight.progress) : null;
    const isHovered = driver.hovered === index && !flight;
    hoverRef.current += ((isHovered ? 1 : 0) - hoverRef.current) * Math.min(1, delta * 10);

    const angle = slotAngle(index, driver.spin.rotation);
    const [x, y, z] = slotPosition(angle, giveWay?.spread ?? 1);
    group.position.set(x, y + bobOffset(layout, driver.seconds), z);
    // Each island turns a little with the ring, so that its object faces out of it.
    group.rotation.y = angle * 0.35;
    group.scale.setScalar(
      RING.scale * (giveWay?.scale ?? 1) * (1 + (HOVER.scale - 1) * hoverRef.current),
    );
    group.visible = (giveWay?.opacity ?? 1) > 0.01;

    const opacity = giveWay?.opacity ?? 1;
    const brightness = glowAt(dayRef.current) * (1 + (HOVER.glow - 1) * hoverRef.current);
    group.traverse((child) => {
      if (!(child instanceof Mesh || child instanceof Line)) return;
      const material: unknown = child.material;
      if (!(material instanceof Material)) return;
      const data: unknown = material.userData;
      if (material instanceof MeshBasicMaterial && isGlowData(data)) {
        material.color.copy(data.glowColor).multiplyScalar(data.strength * brightness * data.pulse);
      }
      if (!opacities.has(material)) opacities.set(material, material.opacity);
      const own = opacities.get(material) ?? 1;
      // Opacity is a uniform and blending is state: no shader is rebuilt.
      material.transparent = own < 1 || opacity < 1;
      material.opacity = own * opacity;
    });
    if (glowRef.current) {
      glowRef.current.opacity =
        GLOW.opacity * glowAt(dayRef.current) * opacity * (1 + hoverRef.current);
    }
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    driver.hover(index);
  };
  const handleOut = () => {
    if (driver.hovered === index) driver.hover(null);
  };
  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (!driver.wasDrag) onOpen(index);
  };

  return (
    <group ref={groupRef} onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
      <mesh geometry={rock}>
        <meshLambertMaterial vertexColors flatShading />
      </mesh>
      <CarouselObject id={id} driver={driver} color={layout.color} />
      <sprite position={[0, GLOW.y, 0]} scale={[GLOW.width, GLOW.height, 1]} raycast={() => null}>
        <spriteMaterial
          ref={glowRef}
          map={glow}
          color={layout.color}
          opacity={GLOW.opacity}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

// The faint ring of light the islands travel on.
function RingPath() {
  return (
    <mesh position-y={RING.y - 0.9} rotation-x={Math.PI / 2} raycast={() => null}>
      <torusGeometry args={[RING.radius, 0.012, 3, 96]} />
      <meshBasicMaterial color={neutrals.foreground} transparent opacity={0.25} />
    </mesh>
  );
}

function World({
  driver,
  ids,
  dayRef,
  onOpen,
}: Pick<CarouselSceneProps, "driver" | "ids" | "onOpen"> & { dayRef: RefObject<number> }) {
  // One glow texture, tinted by each island's halo, the stars and the clouds.
  const glow = useGlowTexture();

  return (
    <>
      <Stars dayRef={dayRef} glow={glow} />
      <Clouds dayRef={dayRef} glow={glow} />
      <RingPath />
      {ids.map((id, index) => (
        <CarouselIsland
          key={id}
          driver={driver}
          id={id}
          index={index}
          dayRef={dayRef}
          glow={glow}
          onOpen={onOpen}
        />
      ))}
    </>
  );
}

export function CarouselScene({
  driver,
  ids,
  isActive,
  isVisible,
  isCompact,
  onReady,
  onFail,
  onOpen,
}: CarouselSceneProps) {
  const dayRef = useDayRef();
  const tintRef = useRef<SkyTint | null>(null);
  // Weak devices lose the bloom and render fewer pixels; PerformanceMonitor decides.
  const [isLowQuality, setLowQuality] = useState(false);
  const maxDpr = isLowQuality ? 1 : isCompact ? 1.5 : 2;

  return (
    <div
      className={cn(
        "absolute inset-0 transition-opacity duration-700",
        isVisible ? "opacity-100" : "opacity-0",
      )}
    >
      <Canvas
        // No tone mapping: the colours match the page's.
        flat
        dpr={[1, maxDpr]}
        frameloop={isActive ? "always" : "demand"}
        camera={{
          fov: CAMERA.fov,
          near: CAMERA.near,
          far: CAMERA.far,
          position: [0, CAMERA.height, 12],
        }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Rig driver={driver} ids={ids} tintRef={tintRef} />
        {/* The day moves toward the page's theme in place: the scene is never rebuilt. */}
        <DayEasing dayRef={dayRef} />
        <SkyBackdrop dayRef={dayRef} tintRef={tintRef} />
        <SceneLights
          dayRef={dayRef}
          ambient={LIGHT.ambient}
          sun={LIGHT.sun}
          sunPositions={{ night: LIGHT.sunPosition, day: SUNSET_POSITION }}
        />
        <World driver={driver} ids={ids} dayRef={dayRef} onOpen={onOpen} />
        <Sparkles
          count={isCompact ? 24 : 70}
          scale={[12, 6, 9]}
          position-y={0.5}
          size={2.5}
          speed={0.3}
          opacity={0.6}
          color={neutrals.foreground}
        />
        <Lifecycle onReady={onReady} onFail={onFail} />
        {!isLowQuality && (
          <EffectComposer multisampling={isCompact ? 0 : 4} enableNormalPass={false}>
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={0.85} />
            <Vignette offset={0.35} darkness={0.4} />
          </EffectComposer>
        )}
        {/* Mounted only while rendering, so that a pause never counts as slow frames. */}
        {isActive && (
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => {
              setLowQuality(true);
            }}
            onFallback={() => {
              setLowQuality(true);
            }}
            onIncline={() => {
              setLowQuality(false);
            }}
          />
        )}
      </Canvas>
    </div>
  );
}

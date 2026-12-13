"use client";

import { Line } from "@react-three/drei";
import { Canvas, type CanvasProps, useFrame } from "@react-three/fiber";
import { type ComponentRef, type RefObject, useEffect, useMemo, useRef } from "react";
import type { Group, Sprite } from "three";
import {
  DayEasing,
  Dome,
  SceneLights,
  SkyBackdrop,
  SkyFog,
  useDayRef,
  useGlowTexture,
  useLook,
} from "@/components/three/atmosphere";
import { islandColors, palette } from "@/lib/design-tokens";
import type { IslandSlug } from "@/lib/game/islands";
import { createRockGeometry } from "@/components/three/rock-geometry";
import type { Vec3 } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { glowAt } from "@/lib/theme/atmosphere";
import { type LevelState, worldMap } from "@/lib/world/map";

// A level not taken yet: a quiet warm grey, near the night's muted text.
const DIM = "#9b968b";
// World units per second that the dashes of a path travel.
const FLOW_SPEED = 0.25;

// Gilt once won (the active state is gilt), the glazed key's bone for the level to take next, as
// the still picture draws them (components/world/world-map-picture.tsx).
const beaconColor: Record<LevelState, string> = {
  won: palette.gilt,
  next: palette.primary,
  open: DIM,
};

function MapIsland({
  position,
  radius,
  seed,
  state,
  paint,
  dayRef,
}: {
  position: Vec3;
  radius: number;
  seed: number;
  state: LevelState;
  paint: (typeof islandColors)[IslandSlug];
  dayRef: RefObject<number>;
}) {
  const rock = useMemo(() => createRockGeometry(seed), [seed]);
  const beacon = useRef<Group>(null);
  const halo = useRef<Sprite>(null);
  const glow = useGlowTexture();
  const elapsed = useRef(seed);
  const scale = radius / 1.15;
  const color = beaconColor[state];
  // The level to take next glows brightest, and pulses.
  const strength = state === "next" ? 1 : state === "won" ? 0.55 : 0.2;

  useEffect(
    () => () => {
      rock.dispose();
    },
    [rock],
  );
  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, MAX_FRAME_SECONDS);
    if (beacon.current) {
      beacon.current.rotation.y = elapsed.current * 0.8;
      beacon.current.position.y = 0.75 + Math.sin(elapsed.current * 1.6) * 0.06;
    }
    if (halo.current && state === "next") {
      const pulse = 1.6 + Math.sin(elapsed.current * 2.4) * 0.25;
      halo.current.scale.set(pulse, pulse, 1);
    }
  });
  useLook(dayRef, (_, day) => {
    if (halo.current) halo.current.material.opacity = strength * (0.35 + 0.65 * glowAt(day));
  });

  return (
    <group position={position}>
      <mesh geometry={rock} scale={[scale, scale, scale]}>
        <meshStandardMaterial color={paint.side} flatShading />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 0.92, 7]} />
        <meshStandardMaterial color={paint.top} flatShading />
      </mesh>
      <group ref={beacon} position={[0, 0.75, 0]}>
        <mesh scale={state === "next" ? 1.3 : 1}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={strength}
            flatShading
          />
        </mesh>
        <sprite ref={halo} scale={[1.2, 1.2, 1]}>
          <spriteMaterial map={glow} color={color} transparent depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
}

// A path of light from one island to the next: lit once the first of them is won.
function MapPath({ points, isLit }: { points: Vec3[]; isLit: boolean }) {
  const dashes = useRef<ComponentRef<typeof Line>>(null);

  useFrame((_, delta) => {
    const material = dashes.current?.material;
    if (material && isLit) material.dashOffset -= Math.min(delta, MAX_FRAME_SECONDS) * FLOW_SPEED;
  });

  // drei's Line builds its geometry and material from these props, and disposes of both.
  return (
    <Line
      ref={dashes}
      points={points}
      color={isLit ? palette.gilt : DIM}
      lineWidth={isLit ? 2.5 : 1.5}
      transparent
      opacity={isLit ? 1 : 0.6}
      dashed
      dashSize={0.14}
      gapSize={0.09}
    />
  );
}

type WorldMapSceneProps = {
  states: readonly LevelState[];
  // The world's direction, whose island's colours paint the islands.
  direction: IslandSlug;
  // "demand" while the scene is out of view: it then draws only when something changes.
  frameloop: NonNullable<CanvasProps["frameloop"]>;
  onReady: () => void;
};

// A world's map as a scene: a chain of islands, one per level, joined by paths, with a beacon
// over each that shows the level's state. Decoration only: the list under it is the navigation.
export function WorldMapScene({ states, direction, frameloop, onReady }: WorldMapSceneProps) {
  const dayRef = useDayRef();
  const paint = islandColors[direction];
  const glow = useGlowTexture();
  const plan = worldMap(states.length);

  return (
    <Canvas
      camera={{ position: plan.camera.position, fov: plan.camera.fov }}
      frameloop={frameloop}
      onCreated={({ camera }) => {
        camera.lookAt(...plan.camera.target);
        onReady();
      }}
    >
      <DayEasing dayRef={dayRef} />
      <SkyBackdrop dayRef={dayRef} />
      <SkyFog dayRef={dayRef} />
      <Dome dayRef={dayRef} glow={glow} />
      <SceneLights
        dayRef={dayRef}
        ambient={1.5}
        sun={2.4}
        sunPositions={{ night: [3, 8, 6], day: [8, 4, 5] }}
      />
      {plan.paths.map((points, index) => (
        <MapPath key={index} points={points} isLit={states[index] === "won"} />
      ))}
      {plan.islands.map((position, index) => (
        <MapIsland
          key={index}
          position={position}
          radius={plan.radius}
          seed={7 + index * 13}
          state={states[index] ?? "open"}
          paint={paint}
          dayRef={dayRef}
        />
      ))}
    </Canvas>
  );
}

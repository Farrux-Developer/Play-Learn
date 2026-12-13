"use client";

import { Canvas, type CanvasProps, useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  ExtrudeGeometry,
  type Group,
  Shape,
  SRGBColorSpace,
  type Sprite,
  Vector3,
} from "three";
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
import type { LevelScene as Layout } from "@/content/world-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import { islandColors, neutrals, palette } from "@/lib/design-tokens";
import type { IslandSlug } from "@/lib/game/islands";
import { createRockGeometry } from "@/components/three/rock-geometry";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { DECK, ISLAND_RADIUS, crossingPath, diorama, stoneX } from "@/lib/world/diorama";
import type { SceneState } from "@/lib/world/scene-state";

const WOOD = "#a16207";
const CRACKED = "#57534e";
// How long the crossing takes, in seconds.
const CROSSING_SECONDS = 2.4;
const CHARACTER_RADIUS = 0.28;
const CHARACTER_HEIGHT = 0.9;

// What the browser made of the colours already read, and the one canvas that reads them. The
// learner types a colour a letter at a time, so the cache is emptied when it grows large.
const readColors = new Map<string, string | null>();
let colorReader: CanvasRenderingContext2D | null | undefined;

// A colour the learner wrote, as the browser reads it, or `fallback` when the browser does not
// know it: Three.js would warn about a name it does not know.
function cssColor(value: string | null, fallback: string): string {
  if (value === null) return fallback;
  if (!readColors.has(value)) {
    colorReader ??= document.createElement("canvas").getContext("2d");
    if (!colorReader) return fallback;
    const unset = "#010203";
    colorReader.fillStyle = unset;
    colorReader.fillStyle = value;
    if (readColors.size >= 256) readColors.clear();
    readColors.set(value, colorReader.fillStyle === unset ? null : colorReader.fillStyle);
  }

  return readColors.get(value) ?? fallback;
}

type IslandPaint = (typeof islandColors)[IslandSlug];

// An island of the world's direction: its top and, under it, the rock in the island's side colour,
// as the still picture draws them (components/world/level-picture.tsx).
function Island({
  position,
  seed,
  paint,
}: {
  position: [number, number, number];
  seed: number;
  paint: IslandPaint;
}) {
  const rock = useMemo(() => createRockGeometry(seed), [seed]);
  const scale = ISLAND_RADIUS / 1.15;

  useEffect(
    () => () => {
      rock.dispose();
    },
    [rock],
  );

  return (
    <group position={position}>
      <mesh geometry={rock} scale={[scale, scale, scale]}>
        <meshStandardMaterial color={paint.side} flatShading />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[ISLAND_RADIUS * 0.92, 7]} />
        <meshStandardMaterial color={paint.top} flatShading />
      </mesh>
    </group>
  );
}

function Bridge({ layout, state }: { layout: Layout; state: SceneState }) {
  const { places } = diorama(layout);

  return (
    <group>
      {places.map((place, index) => {
        const plank = state.planks[index] ?? "missing";
        if (plank === "missing") return null;
        const isCracked = plank === "cracked";
        const color = isCracked ? CRACKED : cssColor(state.plankColors[index] ?? null, WOOD);

        return (
          <mesh
            key={index}
            position={[place.x, isCracked ? -0.18 : -DECK / 2, 0]}
            rotation={[isCracked ? 0.25 : 0, 0, isCracked ? (index % 2 === 0 ? 0.18 : -0.18) : 0]}
          >
            <boxGeometry args={[place.width * 0.9, DECK, 1.1]} />
            <meshStandardMaterial color={color} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

// The platform the learner's CSS shapes: a slab with rounded corners in the middle of the gap.
function Platform({ platform }: { platform: NonNullable<SceneState["platform"]> }) {
  const { width, depth, radius } = platform;
  const geometry = useMemo(() => {
    const w = Math.max(width, 0.05);
    const d = Math.max(depth, 0.05);
    const r = Math.min(radius, w / 2, d / 2);
    const shape = new Shape();
    shape.moveTo(-w / 2 + r, -d / 2);
    shape.lineTo(w / 2 - r, -d / 2);
    shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    shape.lineTo(w / 2, d / 2 - r);
    shape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    shape.lineTo(-w / 2 + r, d / 2);
    shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    shape.lineTo(-w / 2, -d / 2 + r);
    shape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

    return new ExtrudeGeometry(shape, { depth: DECK, bevelEnabled: false, curveSegments: 6 });
  }, [width, depth, radius]);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  return (
    // The shape is drawn in x and y and extruded along z: turned to lie flat, its top at y = 0.
    <mesh geometry={geometry} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <meshStandardMaterial color={cssColor(platform.color, WOOD)} flatShading />
    </mesh>
  );
}

function Stones({ layout, stones }: { layout: Layout; stones: readonly number[] }) {
  return (
    <group>
      {stones.map((metres, index) => (
        <mesh key={index} position={[stoneX(layout, metres), -DECK / 2, 0]}>
          <cylinderGeometry args={[0.45, 0.55, DECK, 7]} />
          <meshStandardMaterial color="#94a3b8" flatShading />
        </mesh>
      ))}
    </group>
  );
}

// The far island's sign: a board on a post, with the learner's heading painted on it.
function Sign({ position, text }: { position: [number, number, number]; text: string | null }) {
  // A new texture for each text: the sign changes only when the learner's heading does.
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 192;
    const context = canvas.getContext("2d");
    if (context) {
      context.fillStyle = "#fef3c7";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#292524";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = "bold 56px sans-serif";
      context.fillText(text ?? "", canvas.width / 2, canvas.height / 2, canvas.width - 40);
    }
    const created = new CanvasTexture(canvas);
    created.colorSpace = SRGBColorSpace;

    return created;
  }, [text]);

  useEffect(
    () => () => {
      texture.dispose();
    },
    [texture],
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[0.08, 1.2, 0.08]} />
        <meshStandardMaterial color={WOOD} flatShading />
      </mesh>
      <mesh position={[0, 1.2, 0.05]}>
        <planeGeometry args={[1.6, 0.6]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
}

// The mentor: a small floating lantern robot, gilt under a cap of the island's side, with a glow,
// bobbing above the near island.
function Mentor({
  position,
  cap,
  dayRef,
}: {
  position: [number, number, number];
  cap: string;
  dayRef: RefObject<number>;
}) {
  const group = useRef<Group>(null);
  const halo = useRef<Sprite>(null);
  const glow = useGlowTexture();
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, MAX_FRAME_SECONDS);
    if (group.current)
      group.current.position.y = position[1] + Math.sin(elapsed.current * 2) * 0.08;
  });
  useLook(dayRef, (look) => {
    if (halo.current) halo.current.material.opacity = 0.35 + 0.5 * look.glow;
  });

  return (
    <group ref={group} position={position}>
      <mesh>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial
          color={palette.gilt}
          emissive={palette.gilt}
          emissiveIntensity={0.8}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.1, 8]} />
        <meshStandardMaterial color={cap} flatShading />
      </mesh>
      <sprite ref={halo} scale={[1.4, 1.4, 1]}>
        <spriteMaterial map={glow} color={palette.gilt} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

// The character: a capsule, as in Code Quest. Once the level is won it walks the bridge.
function Character({ layout, crossed }: { layout: Layout; crossed: boolean }) {
  const group = useRef<Group>(null);
  const progress = useRef(crossed ? 1 : 0);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const path = useMemo(
    () => crossingPath(layout).map(([x, y, z]) => new Vector3(x, y, z)),
    [layout],
  );
  const start = diorama(layout).character;

  useFrame((state, delta) => {
    const figure = group.current;
    if (!figure) return;
    if (!crossed) {
      progress.current = 0;
      figure.position.set(...start);
      return;
    }
    if (progress.current < 1) {
      progress.current = prefersStillness
        ? 1
        : Math.min(1, progress.current + Math.min(delta, MAX_FRAME_SECONDS) / CROSSING_SECONDS);
      state.invalidate();
    }
    const along = progress.current * (path.length - 1);
    const index = Math.min(Math.floor(along), path.length - 2);
    figure.position.lerpVectors(path[index], path[index + 1], along - index);
  });

  return (
    <group ref={group} position={start}>
      <mesh position={[0, CHARACTER_HEIGHT / 2, 0]}>
        <capsuleGeometry
          args={[CHARACTER_RADIUS, CHARACTER_HEIGHT - 2 * CHARACTER_RADIUS, 4, 12]}
        />
        <meshStandardMaterial color={palette.primary} flatShading />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, CHARACTER_HEIGHT * 0.72, CHARACTER_RADIUS - 0.02]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={neutrals.foreground} />
        </mesh>
      ))}
    </group>
  );
}

type LevelSceneProps = {
  layout: Layout;
  state: SceneState;
  // The world's direction, whose island's colours paint the islands.
  direction: IslandSlug;
  // "demand" while the scene is out of view: it then draws only when something changes.
  frameloop: NonNullable<CanvasProps["frameloop"]>;
  onReady: () => void;
};

// A level's diorama: two islands and the gap the learner bridges, what their work builds there,
// the mentor and the character. It shows the state it is given and decides nothing.
export function LevelScene({ layout, state, direction, frameloop, onReady }: LevelSceneProps) {
  const dayRef = useDayRef();
  const paint = islandColors[direction];
  const glow = useGlowTexture();
  const plan = diorama(layout);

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
      <Island position={plan.near} seed={11} paint={paint} />
      <Island position={plan.far} seed={23} paint={paint} />
      <Bridge layout={layout} state={state} />
      {state.platform && <Platform platform={state.platform} />}
      <Stones layout={layout} stones={state.stones} />
      <Sign position={plan.sign} text={state.sign} />
      <Mentor position={plan.mentor} cap={paint.side} dayRef={dayRef} />
      <Character layout={layout} crossed={state.crossed} />
    </Canvas>
  );
}

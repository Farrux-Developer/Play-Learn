"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import { type Group, PerspectiveCamera } from "three";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { HeroLights } from "@/components/three/hero-lights";
import { GroundIsland, LandmarkPart, useLandmark } from "@/components/three/kit/diorama";
import { Instances, type Item, useModel } from "@/components/three/kit/instances";
import { SceneKit, useKit } from "@/components/three/kit/scene-kit";
import { useToon } from "@/components/three/kit/toon";
import { Lifecycle } from "@/components/three/lifecycle";
import { islandColors } from "@/lib/design-tokens";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { firTree, roundTree } from "@/lib/games/forest/models";
import { lampPost, lampShapes } from "@/lib/games/warehouse/models";
import { bareIsland, buildLandmark } from "@/lib/landmarks";
import { hexToRgb } from "@/lib/landmarks/colour";
import { islandBase } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkTones } from "@/lib/landmarks/tones";
import { type HallParts, type PartState, QUARTERS } from "@/lib/play/hall";
import {
  balloon,
  cottage,
  goldenTree,
  type HallShares,
  ISLET,
  plank,
  type TownItem,
  townOf,
} from "@/lib/play/town";

// The size of the island all four share, and of the quarters on it; and how far a quarter's own
// slab stands out of the ground.
const GROUND = 2.7;
const QUARTER = 1.08;
const SPREAD = 1.36;
const SLAB = 0.1;
// Seconds a new quarter or islet takes to rise.
const RISE = 0.9;
// Radians a second the island turns by itself, and how much of a thrown turn a second keeps.
const TURN = 0.11;
const GLIDE = 0.06;

// The ground under the four quarters: one wide island of sand-coloured clay.
function Ground() {
  const { geometry, material } = useLandmark(() => {
    const tones = landmarkTones("game-dev");

    return islandBase(
      { ...tones, top: tones.ganch, topLight: tones.ganch, side: tones.wood, rock: tones.rock },
      { lod: "scene", seed: 5 },
    );
  }, "ground");

  return <mesh geometry={geometry} material={material} scale={[GROUND, 1.9, GROUND]} />;
}

// A plot whose game has not begun: a ring of its direction's colour with four pegs, marked out for
// the building to come.
function Plot({ id }: { id: IslandSlug }) {
  const { ramp } = useKit();
  const [x, z] = QUARTERS[id];
  const { top } = islandColors[id];

  return (
    <group position={[x * SPREAD, 0, z * SPREAD]} scale={QUARTER * 1.15}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <ringGeometry args={[0.78, 0.9, 40]} />
        <meshToonMaterial color={top} gradientMap={ramp} />
      </mesh>
      {PEGS.map((turn) => (
        <mesh key={turn} position={[Math.cos(turn) * 0.84, 0.14, Math.sin(turn) * 0.84]}>
          <cylinderGeometry args={[0.07, 0.09, 0.28, 10]} />
          <meshToonMaterial color={top} gradientMap={ramp} />
        </mesh>
      ))}
    </group>
  );
}

const PEGS = [1, 3, 5, 7].map((eighth) => (eighth * Math.PI) / 4);

// The round court in the middle, where the four quarters meet, and the golden tree of whoever
// found every hidden seed.
function Court({ hasTree }: { hasTree: boolean }) {
  const { ramp } = useKit();
  const tree = useModel(goldenTree);
  const material = useToon({ vertexColors: true });

  return (
    <>
      <mesh position-y={0.03}>
        <cylinderGeometry args={[0.42, 0.48, 0.1, 32]} />
        <meshToonMaterial color={islandColors["game-dev"].top} gradientMap={ramp} />
      </mesh>
      {hasTree && (
        <Rise depth={1} isStill={false}>
          <mesh geometry={tree} material={material} position-y={0.08} scale={0.95} />
        </Rise>
      )}
    </>
  );
}

// Something that comes up out of the ground once, and asks for frames only while it does.
function Rise({
  depth,
  isStill,
  children,
}: {
  depth: number;
  isStill: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<Group>(null);
  const progress = useRef(isStill ? 1 : 0);
  const invalidate = useThree((three) => three.invalidate);

  useFrame((_, delta) => {
    if (!ref.current) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.05) / RISE);
    const eased = 1 - (1 - progress.current) ** 3;
    ref.current.position.y = -(1 - eased) * depth;
    ref.current.scale.setScalar(0.4 + 0.6 * eased);
    if (progress.current < 1) invalidate();
  });

  return <group ref={ref}>{children}</group>;
}

// One quarter: the bare slab once its game has begun, the landmark on it once the game is done.
function Quarter({ id, state, isStill }: { id: LandmarkId; state: PartState; isStill: boolean }) {
  const model = state === "raised" ? buildLandmark(id, "scene") : bareIsland(id, "scene");
  const { geometry, material } = useLandmark(() => model.body, `${id}:${state}`);
  const [x, z] = QUARTERS[id];

  return (
    <group position={[x * SPREAD, SLAB, z * SPREAD]} rotation-y={-Math.PI / 10} scale={QUARTER}>
      <Rise depth={1.6} isStill={isStill}>
        <mesh geometry={geometry} material={material} />
        {model.parts.map((part) => (
          <LandmarkPart key={part.name} part={part} isStill={isStill} />
        ))}
      </Rise>
    </group>
  );
}

const LEAVES: Record<IslandSlug, string> = {
  web: "#8fae5a",
  ai: "#5c9c70",
  backend: "#a3a24f",
  "game-dev": "#7bb069",
};
const LAMP = "#ffd27a";

const itemsOf = (
  things: readonly TownItem[],
  colour?: (island: IslandSlug) => string,
): readonly Item[] =>
  things.map(({ island, at, scale, turn }) => ({
    at,
    scale,
    turn: [0, turn, 0],
    ...(colour ? { colour: colour(island) } : {}),
  }));

function Cottages({ island, houses }: { island: IslandSlug; houses: readonly TownItem[] }) {
  const geometry = useModel(() => cottage(hexToRgb(islandColors[island].side)));
  const material = useToon({ vertexColors: true });
  const items = useMemo(() => itemsOf(houses), [houses]);

  return <Instances geometry={geometry} material={material} items={items} capacity={2} ease={5} />;
}

// What the games have brought: an islet beyond each quarter, its bridge, trees, houses and lamps.
function Town({ shares, isStill }: { shares: HallShares; isStill: boolean }) {
  const { islets, things } = useMemo(() => townOf(shares), [shares]);
  const material = useToon({ vertexColors: true });
  const tree = useModel(roundTree);
  const fir = useModel(firTree);
  const post = useModel(lampPost);
  const lamp = useModel(lampShapes.ok);
  const board = useModel(plank);
  const items = useMemo(
    () => ({
      tree: itemsOf(things.tree, (island) => LEAVES[island]),
      fir: itemsOf(things.fir, () => "#4f8a6c"),
      post: itemsOf(things.post, () => "#d9c3a4"),
      lamp: itemsOf(things.lamp, () => LAMP),
      plank: itemsOf(things.plank),
    }),
    [things],
  );
  const shared = { material, ease: 5 };

  return (
    <>
      {islets.map(({ island, at }) => (
        <group key={island} position={[...at]}>
          <Rise depth={1.4} isStill={isStill}>
            <GroundIsland id={island} radius={ISLET.radius} height={1.1} />
          </Rise>
        </group>
      ))}
      <Instances geometry={tree} items={items.tree} capacity={12} {...shared} />
      <Instances geometry={fir} items={items.fir} capacity={8} {...shared} />
      <Instances geometry={post} items={items.post} capacity={8} {...shared} />
      <Instances geometry={lamp} items={items.lamp} capacity={8} {...shared} />
      <Instances geometry={board} items={items.plank} capacity={24} {...shared} />
      {islandOrder.map((island) => (
        <Cottages
          key={island}
          island={island}
          houses={things.house.filter((house) => house.island === island)}
        />
      ))}
    </>
  );
}

// The balloon over a finished island, in a slow wide circle.
function Balloon({ isStill }: { isStill: boolean }) {
  const ref = useRef<Group>(null);
  const geometry = useModel(balloon);
  const material = useToon({ vertexColors: true });

  useFrame(() => {
    const seconds = isStill ? 0 : performance.now() / 1000;
    ref.current?.position.set(
      Math.cos(seconds * 0.2) * 2.6,
      2.5 + Math.sin(seconds * 0.7) * 0.12,
      Math.sin(seconds * 0.2) * 2.6,
    );
  });

  return (
    <group ref={ref}>
      <mesh geometry={geometry} material={material} />
    </group>
  );
}

// Frames the whole island in a wide box and in a tall one alike, and steps back once there are
// islets round it.
function Frame({ isWide }: { isWide: boolean }) {
  const camera = useThree((three) => three.camera);
  const { width, height } = useThree((three) => three.size);
  const invalidate = useThree((three) => three.invalidate);
  const reach = useRef(isWide ? 1.28 : 1);

  useEffect(() => {
    invalidate();
  }, [width, height, isWide, invalidate]);

  useFrame((_, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const target = isWide ? 1.28 : 1;
    reach.current += (target - reach.current) * Math.min(1, delta * 2.5);
    if (Math.abs(target - reach.current) < 0.002) reach.current = target;
    else invalidate();
    const away = Math.max(1, 1.35 / (width / height)) * reach.current;
    camera.position.set(0, 5.9 * away, 12.6 * away);
    camera.lookAt(0, 0.1, 0);
    if (camera.far !== 90) {
      assign(camera, { far: 90 });
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

// Where the visitor's hand has turned the island to, and how fast it still goes round.
export type Spin = { angle: number; speed: number; isHeld: boolean };

function Turntable({
  spinRef,
  isStill,
  children,
}: {
  spinRef: RefObject<Spin>;
  isStill: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    const spin = spinRef.current;
    const step = Math.min(delta, 0.1);
    if (!spin.isHeld) {
      spin.speed *= GLIDE ** step;
      if (!isStill) spin.angle += (TURN + spin.speed) * step;
    }
    if (ref.current) ref.current.rotation.y = spin.angle;
  });

  return <group ref={ref}>{children}</group>;
}

export type SharedIslandProps = {
  parts: HallParts;
  shares: HallShares;
  // Whether every hidden seed was found.
  hasTree: boolean;
  spinRef: RefObject<Spin>;
  isActive: boolean;
  isStill: boolean;
  onReady: () => void;
  onFail: () => void;
};

// The island that grows with the games: every game begun lays its quarter's slab and an islet
// behind it, every mission adds to the islet, every game done raises its landmark. It turns by
// itself, and a drag turns it by hand.
export default function SharedIsland({
  parts,
  shares,
  hasTree,
  spinRef,
  isActive,
  isStill,
  onReady,
  onFail,
}: SharedIslandProps) {
  const dayRef = useDayRef();
  const hasIslets = islandOrder.some((id) => shares[id] > 0);
  const isDone = islandOrder.every((id) => parts[id] === "raised");

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop={isActive && !isStill ? "always" : "demand"}
      camera={{ fov: 30, near: 1, far: 90, position: [0, 5.9, 12.6] }}
      style={{ pointerEvents: "none" }}
    >
      <Frame isWide={hasIslets} />
      <DayEasing dayRef={dayRef} />
      <SceneKit dayRef={dayRef}>
        <HeroLights dayRef={dayRef} />
        <Turntable spinRef={spinRef} isStill={isStill}>
          <Ground />
          <Court hasTree={hasTree} />
          {islandOrder.map((id) =>
            parts[id] === "empty" ? (
              <Plot key={id} id={id} />
            ) : (
              <Quarter key={`${id}:${parts[id]}`} id={id} state={parts[id]} isStill={isStill} />
            ),
          )}
          <Town shares={shares} isStill={isStill} />
        </Turntable>
        {isDone && <Balloon isStill={isStill} />}
      </SceneKit>
      <Lifecycle isComplete onReady={onReady} onFail={onFail} />
    </Canvas>
  );
}

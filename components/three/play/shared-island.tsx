"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Group, type InstancedMesh, PerspectiveCamera } from "three";
import { DayEasing, useDayRef } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { landmarkGeometry, partPlacer } from "@/components/three/hero-geometry";
import { HeroLights } from "@/components/three/hero-lights";
import { createLandmarkMaterial } from "@/components/three/hero-materials";
import { SceneKit, useKit } from "@/components/three/kit/scene-kit";
import { Lifecycle } from "@/components/three/lifecycle";
import { islandColors } from "@/lib/design-tokens";
import { type IslandSlug, islandOrder } from "@/lib/game/islands";
import { bareIsland, buildLandmark } from "@/lib/landmarks";
import { copiesOf, type MovingPart } from "@/lib/landmarks/model";
import { islandBase } from "@/lib/landmarks/strata";
import { type LandmarkId, landmarkTones } from "@/lib/landmarks/tones";
import { type HallParts, type PartState, QUARTERS } from "@/lib/play/hall";

// The size of the island all four share, and of the quarters on it; and how far a quarter's own
// slab stands out of the ground.
const GROUND = 2.7;
const QUARTER = 1.08;
const SPREAD = 1.36;
const SLAB = 0.1;
// Seconds a new quarter takes to rise.
const RISE = 0.9;

function useLandmark(make: () => Parameters<typeof landmarkGeometry>[0], key: string) {
  const kit = useKit();
  const geometry = useMemo(
    () => landmarkGeometry(make(), { marks: true }),
    // The key names what `make` builds; the function itself is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  const material = useMemo(() => createLandmarkMaterial(kit, { trim: { value: 0 } }), [kit]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return { geometry, material };
}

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

// A moving part of a landmark, at rest: the shared island is a still scene.
function StillPart({ part }: { part: MovingPart }) {
  const kit = useKit();
  const ref = useRef<InstancedMesh>(null);
  const copies = copiesOf(part).length;
  const geometry = useMemo(
    () =>
      landmarkGeometry(part.mesh, { marks: true, ...(part.glow ? { glowCopies: copies } : {}) }),
    [part, copies],
  );
  const material = useMemo(
    () => createLandmarkMaterial(kit, { trim: { value: 0 }, lantern: Boolean(part.glow) }),
    [kit, part],
  );

  useEffect(() => {
    if (ref.current) partPlacer(part)(ref.current, 0);

    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [part, geometry, material]);

  return <instancedMesh ref={ref} args={[geometry, material, copies]} frustumCulled={false} />;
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

// The round court in the middle, where the four quarters meet.
function Court() {
  const { ramp } = useKit();

  return (
    <mesh position-y={0.03}>
      <cylinderGeometry args={[0.42, 0.48, 0.1, 32]} />
      <meshToonMaterial color={islandColors["game-dev"].top} gradientMap={ramp} />
    </mesh>
  );
}

// One quarter: the bare slab once its game has begun, the landmark on it once the game is done.
function Quarter({ id, state, isStill }: { id: LandmarkId; state: PartState; isStill: boolean }) {
  const groupRef = useRef<Group>(null);
  const progress = useRef(isStill ? 1 : 0);
  const invalidate = useThree((three) => three.invalidate);
  const model = state === "raised" ? buildLandmark(id, "scene") : bareIsland(id, "scene");
  const { geometry, material } = useLandmark(() => model.body, `${id}:${state}`);
  const [x, z] = QUARTERS[id];

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  // It rises out of the ground once, and asks for frames only while it does.
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    progress.current = Math.min(1, progress.current + Math.min(delta, 0.05) / RISE);
    const eased = 1 - (1 - progress.current) ** 3;
    group.position.y = SLAB - (1 - eased) * 1.6;
    if (progress.current < 1) invalidate();
  });

  return (
    <group
      ref={groupRef}
      position={[x * SPREAD, SLAB, z * SPREAD]}
      rotation-y={-Math.PI / 10}
      scale={QUARTER}
    >
      <mesh geometry={geometry} material={material} />
      {model.parts.map((part) => (
        <StillPart key={part.name} part={part} />
      ))}
    </group>
  );
}

// Frames the whole island in a wide box and in a tall one alike.
function Frame() {
  const camera = useThree((three) => three.camera);
  const { width, height } = useThree((three) => three.size);
  const invalidate = useThree((three) => three.invalidate);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const away = Math.max(1, 1.35 / (width / height));
    camera.position.set(0, 5.9 * away, 12.6 * away);
    camera.lookAt(0, 0.1, 0);
    assign(camera, { far: 60 * away });
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, height, invalidate]);

  return null;
}

type SharedIslandProps = {
  parts: HallParts;
  isStill: boolean;
  onReady: () => void;
  onFail: () => void;
};

// The island that grows with the games: every game begun lays its quarter's slab, every game done
// raises its landmark. A still scene, drawn only when something changes.
export default function SharedIsland({ parts, isStill, onReady, onFail }: SharedIslandProps) {
  const dayRef = useDayRef();
  const shown = islandOrder.filter((id: IslandSlug) => parts[id] !== "empty");

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop="demand"
      camera={{ fov: 30, near: 1, far: 60, position: [0, 5.9, 12.6] }}
      style={{ pointerEvents: "none" }}
    >
      <Frame />
      <DayEasing dayRef={dayRef} />
      <SceneKit dayRef={dayRef}>
        <HeroLights dayRef={dayRef} />
        <Ground />
        <Court />
        {islandOrder
          .filter((id) => parts[id] === "empty")
          .map((id) => (
            <Plot key={id} id={id} />
          ))}
        {shown.map((id) => (
          <Quarter key={`${id}:${parts[id]}`} id={id} state={parts[id]} isStill={isStill} />
        ))}
      </SceneKit>
      <Lifecycle isComplete onReady={onReady} onFail={onFail} />
    </Canvas>
  );
}

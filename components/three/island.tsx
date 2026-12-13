"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import type { Group, InstancedMesh } from "three";
import { landmarkGeometry, partPlacer } from "@/components/three/hero-geometry";
import { createLandmarkMaterial, type Uniform } from "@/components/three/hero-materials";
import { useKit } from "@/components/three/kit/scene-kit";
import type { Slot } from "@/lib/hero/layout";
import { bobAt, restTurn, restYaw, stepTurn, type Turn, yawAt } from "@/lib/hero/motion";
import { buildLandmark } from "@/lib/landmarks";
import { copiesOf, type MovingPart } from "@/lib/landmarks/model";
import type { LandmarkId } from "@/lib/landmarks/tones";

// The scene's time, which everything that moves reads: the seconds of motion so far, and how far
// this frame moved them (0 while the scene is still, fading in or paused).
export type HeroClock = { seconds: number; step: number };

// How much the wood trim brightens while the pointer rests on the island's name, and how quickly
// (a time constant) it gets there and back.
const TRIM_BOOST = 0.6;
const TRIM_EASE_SECONDS = 0.2;

// How long an island that is told to stand still takes to stop turning (a time constant).
const STOP_EASE_SECONDS = 0.3;

const ignoreRays = () => undefined;

// One frame of an island, changing `turn` and `trim` in place and allocating nothing: the turn
// (quickened while its name is hovered, then back on its schedule), the bob, and the brightening
// of its trim (the uniform's value). Returns whether anything still eases, so a paused scene asks
// for another frame.
function moveIsland(
  group: Group,
  slot: Slot,
  turn: Turn,
  trim: Uniform,
  clock: HeroClock,
  quick: boolean,
  isStill: boolean,
  delta: number,
): boolean {
  if (clock.step > 0) {
    if (isStill) {
      turn.rate *= Math.exp(-clock.step / STOP_EASE_SECONDS);
      turn.yaw += turn.rate * clock.step;
    } else {
      stepTurn(turn, clock.step, quick, yawAt(slot.index, clock.seconds));
    }
  }
  const target = quick ? TRIM_BOOST : 0;
  const boost =
    target + (trim.value - target) * Math.exp(-Math.min(delta, 0.1) / TRIM_EASE_SECONDS);
  trim.value = Math.abs(boost - target) < 0.002 ? target : boost;

  const [x, y, z] = slot.position;
  group.position.set(x, y + bobAt(slot.index, clock.seconds), z);
  group.rotation.y = turn.yaw;

  return trim.value !== target;
}

type LandmarkPartProps = {
  part: MovingPart;
  clockRef: RefObject<HeroClock>;
  // The island's trim brightness, which its parts' wood (the node tree's) shares with its body.
  trim: Uniform;
};

// One moving part, its copies in one instanced draw call, placed each frame by its motion.
function LandmarkPart({ part, clockRef, trim }: LandmarkPartProps) {
  const kit = useKit();
  const meshRef = useRef<InstancedMesh>(null);
  // The time the copies were last placed for: while the scene's time stands still they are not
  // placed again.
  const placedRef = useRef(Number.NaN);
  const copies = copiesOf(part).length;
  const geometry = useMemo(
    () =>
      landmarkGeometry(part.mesh, { marks: true, ...(part.glow ? { glowCopies: copies } : {}) }),
    [part, copies],
  );
  const material = useMemo(
    () => createLandmarkMaterial(kit, { trim, lantern: Boolean(part.glow) }),
    [kit, part, trim],
  );

  const place = useMemo(() => partPlacer(part), [part]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // Runs before the frame renders, the first one included.
  useFrame(() => {
    const mesh = meshRef.current;
    const { seconds } = clockRef.current;
    if (!mesh || seconds === placedRef.current) return;
    placedRef.current = seconds;
    place(mesh, seconds);
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, copies]}
      // The copies move about the island; its bounds never leave the frame.
      frustumCulled={false}
      raycast={ignoreRays}
    />
  );
}

type IslandProps = {
  slot: Slot;
  clockRef: RefObject<HeroClock>;
  // The island whose name the pointer rests on, if any.
  hoveredRef: RefObject<LandmarkId | null>;
  // The island that stands still, if any: the one a visitor has chosen on the home page.
  stillRef?: RefObject<LandmarkId | null>;
};

// One landmark on its cut-away island: the merged body that never moves (one draw call) and each
// moving part (one instanced draw call each). It turns about its own axis once per TURN_SECONDS,
// a quarter turn from its neighbours, and bobs about its place.
export function Island({ slot, clockRef, hoveredRef, stillRef }: IslandProps) {
  const kit = useKit();
  const groupRef = useRef<Group>(null);
  const model = buildLandmark(slot.id, "scene");
  const trim = useMemo<Uniform>(() => ({ value: 0 }), []);
  const turn = useMemo<Turn>(() => restTurn(slot.index), [slot.index]);
  const body = useMemo(() => landmarkGeometry(model.body, { marks: true }), [model]);
  const bodyMaterial = useMemo(() => createLandmarkMaterial(kit, { trim }), [kit, trim]);

  useEffect(
    () => () => {
      body.dispose();
      bodyMaterial.dispose();
    },
    [body, bodyMaterial],
  );

  useFrame(({ invalidate }, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const quick = hoveredRef.current === slot.id;
    const isStill = stillRef?.current === slot.id;
    if (moveIsland(group, slot, turn, trim, clockRef.current, quick, isStill, delta)) invalidate();
  });

  return (
    <group ref={groupRef} position={slot.position} rotation-y={restYaw(slot.index)}>
      <mesh geometry={body} material={bodyMaterial} raycast={ignoreRays} />
      {model.parts.map((part) => (
        <LandmarkPart key={part.name} part={part} clockRef={clockRef} trim={trim} />
      ))}
    </group>
  );
}

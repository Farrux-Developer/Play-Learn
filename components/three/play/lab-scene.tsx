"use client";

import { useFrame } from "@react-three/fiber";
import {
  CuboidCollider,
  type RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
} from "@react-three/rapier";
import { useRef, useState } from "react";
import type { Group } from "three";
import { useEngine, Zone } from "@/components/three/play/engine";
import { Crates, MovingPlatform, Solids } from "@/components/three/play/parts";
import { approach } from "@/lib/play/character";
import { type LabLevel, labLevels } from "@/lib/play/lab";
import type { PlayLevel, Vec3 } from "@/lib/play/module";
import { groupsOf, PHYSICS } from "@/lib/play/physics";
import { SIGNALS } from "@/lib/play/settings";

const WOOD = "#8c5f3a";
const ZONE: Vec3 = [1.4, 1.8, 1.4];

// The end of a level: a pole with a cloth that moves a little, on a ring of clay.
function Goal({ at }: { at: Vec3 }) {
  const { settings, isStill, complete, signal } = useEngine();
  const clothRef = useRef<Group>(null);
  const colour = SIGNALS[settings.colours].goal;
  const [middle] = useState<Vec3>(() => [at[0], at[1] + 0.9, at[2]]);

  useFrame(({ clock: { elapsedTime } }) => {
    if (clothRef.current && !isStill) {
      clothRef.current.rotation.y = Math.sin(elapsedTime * 1.7) * 0.22;
    }
  });

  return (
    <group position={[...at]}>
      <Zone
        at={middle}
        size={ZONE}
        by={CHARACTER_ONLY}
        onChange={(isTaken) => {
          if (!isTaken) return;
          signal("goal");
          complete();
        }}
      />
      <mesh position-y={0.03} rotation-x={Math.PI / 2} receiveShadow>
        <torusGeometry args={[0.82, 0.07, 10, 40]} />
        <meshStandardMaterial color={colour} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.1, -0.82]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 2.2, 12]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      <group ref={clothRef} position={[0, 1.8, -0.82]}>
        <mesh position-x={0.42} castShadow>
          <boxGeometry args={[0.78, 0.5, 0.035]} />
          <meshStandardMaterial color={colour} roughness={0.95} />
        </mesh>
        {[-0.14, 0.14].map((y) => (
          <mesh key={y} position={[0.42, y, 0]}>
            <boxGeometry args={[0.79, 0.05, 0.045]} />
            <meshStandardMaterial color="#f3ece0" roughness={0.95} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const CHARACTER_ONLY = ["character"] as const;
const CRATE_ONLY = ["crate"] as const;

// A plate that a crate presses, and the gate that it lowers into the ground. Pressed once, it stays
// down: a crate pushed a little too far costs nothing.
function PlateAndGate({
  plate,
  gate,
}: {
  plate: NonNullable<LabLevel["plate"]>;
  gate: NonNullable<LabLevel["gate"]>;
}) {
  const { settings, signal } = useEngine();
  const [isDown, setDown] = useState(false);
  const gateRef = useRef<RapierRigidBody>(null);
  const sunk = useRef(0);
  const colours = SIGNALS[settings.colours];

  useBeforePhysicsStep(() => {
    const target = isDown ? gate.drop : 0;
    sunk.current = approach(sunk.current, target, 3, PHYSICS.step);
    const [x, y, z] = gate.at;
    gateRef.current?.setNextKinematicTranslation({ x, y: y - sunk.current, z });
  });
  const [zone] = useState<{ at: Vec3; size: Vec3 }>(() => ({
    at: [plate.at[0], plate.at[1] + 0.5, plate.at[2]],
    size: [plate.size[0] * 0.7, 0.6, plate.size[2] * 0.7],
  }));

  return (
    <>
      <Zone
        at={zone.at}
        size={zone.size}
        by={CRATE_ONLY}
        onChange={(isTaken) => {
          if (!isTaken) return;
          setDown(true);
          signal("plate");
        }}
      />
      <mesh
        position={[plate.at[0], isDown ? 0.012 : plate.at[1], plate.at[2]]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[...plate.size]} />
        <meshStandardMaterial color={isDown ? colours.goal : colours.movable} roughness={0.7} />
      </mesh>
      <RigidBody ref={gateRef} type="kinematicPosition" colliders={false} position={[...gate.at]}>
        <CuboidCollider
          args={[gate.size[0] / 2, gate.size[1] / 2, gate.size[2] / 2]}
          collisionGroups={groupsOf("world")}
        />
        {[-1.36, -0.68, 0, 0.68, 1.36].map((x) => (
          <mesh key={x} position-x={x} castShadow receiveShadow>
            <boxGeometry args={[0.6, gate.size[1], 0.24]} />
            <meshStandardMaterial color={WOOD} roughness={0.85} />
          </mesh>
        ))}
        {[-0.75, 0.75].map((y) => (
          <mesh key={y} position-y={y} castShadow>
            <boxGeometry args={[gate.size[0], 0.22, 0.34]} />
            <meshStandardMaterial color={colours.gate} roughness={0.8} />
          </mesh>
        ))}
      </RigidBody>
    </>
  );
}

// The engine's test scene: the two levels of lib/play/lab.ts.
export function LabScene({ level: { id } }: { level: PlayLevel }) {
  const level = labLevels.find((one) => one.id === id);
  if (!level) return null;

  return (
    <>
      <Solids solids={level.solids} />
      {level.movers.map((mover) => (
        <MovingPlatform key={mover.from.join()} mover={mover} />
      ))}
      <Crates places={level.crates} shower={level.shower} />
      {level.plate && level.gate && <PlateAndGate plate={level.plate} gate={level.gate} />}
      <Goal at={level.goal} />
    </>
  );
}

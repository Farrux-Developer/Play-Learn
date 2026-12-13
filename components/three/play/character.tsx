"use client";

import { useFrame } from "@react-three/fiber";
import {
  CapsuleCollider,
  type RapierCollider,
  type RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
  useRapier,
} from "@react-three/rapier";
import { type RefObject, useEffect, useRef } from "react";
import { type Group, MathUtils } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { useEngine } from "@/components/three/play/engine";
import { approach } from "@/lib/play/character";
import { CharacterDriver } from "@/lib/play/character-driver";
import type { PlayLevel } from "@/lib/play/module";
import { CHARACTER, groupsOf, PHYSICS } from "@/lib/play/physics";
import { groundWay, landingTrauma, shakeArm } from "@/lib/play/spring-arm";
import { playInput, usePlaySession } from "@/store/play-session-store";

// Metres walked before "move" counts as done, and how near an arrow's place counts as reached.
const WALKED = 1.4;
const NEAR = 2.6;
const LOOK_FOR_GROUND = 12;

const CLAY = "#f0dcc0";
const CLOTH = "#2a7f88";
const CAP = "#33302d";
const STITCH = "#f3ece0";
const INK = "#2b211a";

type Limbs = {
  body: RefObject<Group | null>;
  left: RefObject<Group | null>;
  right: RefObject<Group | null>;
};

// The character: a clay figure in a doʻppi, the four-cornered cap of Uzbekistan. Its feet stand at
// the origin and it looks along -z.
function Figure({ body, left, right }: Limbs) {
  return (
    <group ref={body}>
      <mesh position-y={0.52} castShadow>
        <capsuleGeometry args={[0.25, 0.26, 6, 20]} />
        <meshStandardMaterial color={CLOTH} roughness={0.85} />
      </mesh>
      <mesh position-y={0.36} castShadow>
        <cylinderGeometry args={[0.262, 0.275, 0.07, 24]} />
        <meshStandardMaterial color="#e8b458" roughness={0.8} />
      </mesh>
      <mesh position-y={0.97} castShadow>
        <sphereGeometry args={[0.27, 24, 18]} />
        <meshStandardMaterial color={CLAY} roughness={0.8} />
      </mesh>
      <group position={[0, 1.19, 0.015]}>
        <mesh castShadow rotation-y={Math.PI / 4}>
          <cylinderGeometry args={[0.225, 0.33, 0.17, 4, 1]} />
          <meshStandardMaterial color={CAP} roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3].map((side) => (
          <mesh
            key={side}
            rotation-y={(side * Math.PI) / 2}
            position={[
              Math.sin((side * Math.PI) / 2) * 0.188,
              0,
              Math.cos((side * Math.PI) / 2) * 0.188,
            ]}
          >
            <sphereGeometry args={[0.035, 10, 8]} />
            <meshStandardMaterial color={STITCH} roughness={0.9} />
          </mesh>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.1, 0.98, -0.245]}>
          <sphereGeometry args={[0.032, 12, 10]} />
          <meshStandardMaterial color={INK} roughness={0.35} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.3, 0.55, -0.02]} castShadow>
          <sphereGeometry args={[0.085, 14, 10]} />
          <meshStandardMaterial color={CLAY} roughness={0.8} />
        </mesh>
      ))}
      {[left, right].map((ref, index) => (
        <group key={index} ref={ref} position={[index === 0 ? -0.12 : 0.12, 0.24, 0]}>
          <mesh position={[0, -0.16, -0.03]} scale={[1, 0.65, 1.45]} castShadow>
            <sphereGeometry args={[0.1, 14, 10]} />
            <meshStandardMaterial color="#7c4a2f" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const CENTRE = CHARACTER.halfHeight + CHARACTER.radius;

// The character in the world: Rapier's kinematic controller, stepped with the world, and the clay
// figure that turns, walks and lands with it. A fall out of the world brings it back to where it
// last stood firmly; nothing is lost by it.
export function Character({ level }: { level: PlayLevel }) {
  const { actor, arm, settings, isStill } = useEngine();
  const { world, rapier } = useRapier();
  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);
  const groupRef = useRef<Group>(null);
  const figureRef = useRef<Group>(null);
  const bodyPartRef = useRef<Group>(null);
  const leftRef = useRef<Group>(null);
  const rightRef = useRef<Group>(null);
  const driverRef = useRef<CharacterDriver>(null);
  const run = useRef({ walked: 0, squash: 0, stride: 0, heading: Math.PI, home: level.start });

  useEffect(() => {
    const [body, collider] = [bodyRef.current, colliderRef.current];
    if (!body || !collider) return;
    const driver = new CharacterDriver({
      world,
      body,
      collider,
      makeRay: (origin, direction) => new rapier.Ray(origin, direction),
      noSensors: rapier.QueryFilterFlags.EXCLUDE_SENSORS,
    });
    driverRef.current = driver;

    return () => {
      driverRef.current = null;
      driver.dispose();
    };
  }, [world, rapier]);

  useBeforePhysicsStep(() => {
    const driver = driverRef.current;
    const body = bodyRef.current;
    if (!driver || !body) return;
    const { current } = run;
    const { did } = usePlaySession.getState();
    const stick = playInput.move();
    const way = groundWay(arm.yaw, stick.x, stick.y);
    const step = driver.step(
      { ...way, isJumpPressed: playInput.takeJump(), isJumpHeld: playInput.isJumpHeld() },
      settings.tuning,
      PHYSICS.step,
    );
    const { state } = driver;
    const speed = Math.hypot(state.vx, state.vz);
    const at = body.translation();

    const ground = driver.ground(LOOK_FOR_GROUND);
    assign(actor, {
      pace: state.isGrounded ? Math.min(1, speed / CHARACTER.speed) : 0,
      floor: ground?.height ?? PHYSICS.floorOfWorld,
    });
    if (state.isGrounded && ground?.isFixed && at.y - ground.height < CENTRE + 0.1) {
      current.home = [at.x, at.y + 0.05, at.z];
    }
    if (at.y < PHYSICS.floorOfWorld) {
      const [x, y, z] = current.home;
      driver.placeAt({ x, y, z });
    }

    if (step.landing > 0) {
      current.squash = Math.min(1, step.landing / 14);
      shakeArm(arm, landingTrauma(step.landing));
    }
    if (speed > 0.6) current.heading = Math.atan2(-state.vx, -state.vz);
    current.walked += speed * PHYSICS.step;
    if (current.walked > WALKED) did("move", level.tutorial);
    if (step.jumped) did("jump", level.tutorial);
    const hint = level.tutorial.at(usePlaySession.getState().hints);
    if (hint?.until === "reach" && hint.at) {
      const [x, , z] = hint.at;
      if (Math.hypot(at.x - x, at.z - z) < NEAR) did("reach", level.tutorial);
    }
  });

  useFrame((_, delta) => {
    const [group, figure] = [groupRef.current, figureRef.current];
    if (!group || !figure) return;
    group.getWorldPosition(actor.position);
    const dt = Math.min(delta, 0.1);
    const { current } = run;
    const turn = MathUtils.euclideanModulo(
      current.heading - figure.rotation.y + Math.PI,
      Math.PI * 2,
    );
    figure.rotation.y += (turn - Math.PI) * (1 - Math.exp(-14 * dt));

    const [body, left, right] = [bodyPartRef.current, leftRef.current, rightRef.current];
    const isWalking = actor.pace > 0.08;
    current.stride = isWalking ? current.stride + actor.pace * dt * 13 : current.stride;
    const swing = isWalking ? Math.sin(current.stride) * 0.85 * actor.pace : 0;
    if (left) left.rotation.x = approach(left.rotation.x, swing, 20, dt);
    if (right) right.rotation.x = approach(right.rotation.x, -swing, 20, dt);
    current.squash = approach(current.squash, 0, 9, dt);
    if (body) {
      const flat = isStill ? 0 : current.squash * 0.28;
      body.scale.set(1 + flat * 0.6, 1 - flat, 1 + flat * 0.6);
      body.position.y =
        isWalking && !isStill ? Math.abs(Math.sin(current.stride)) * 0.05 * actor.pace : 0;
      body.rotation.x = -0.1 * actor.pace;
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      type="kinematicPosition"
      colliders={false}
      position={[...level.start]}
      enabledRotations={[false, false, false]}
    >
      <CapsuleCollider
        ref={colliderRef}
        args={[CHARACTER.halfHeight, CHARACTER.radius]}
        collisionGroups={groupsOf("character")}
      />
      <group ref={groupRef}>
        <group ref={figureRef} position-y={-CENTRE - CHARACTER.skin} rotation-y={Math.PI}>
          <Figure body={bodyPartRef} left={leftRef} right={rightRef} />
        </group>
      </group>
    </RigidBody>
  );
}

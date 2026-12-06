"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  CapsuleCollider,
  Physics,
  type RapierRigidBody,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
} from "@react-three/rapier";
import { type RefObject, Suspense, useEffect, useMemo, useRef } from "react";
import {
  Color,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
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
import { neutrals, palette } from "@/lib/design-tokens";
import { gameInput, heading } from "@/lib/game/input";
import {
  FRAGMENT_REACH,
  type Level,
  PLATFORM_THICKNESS,
  PORTAL_REACH,
  type Platform,
  type Spot,
  levelAt,
} from "@/lib/game/levels";
import {
  CHARACTER_HALF_HEIGHT,
  CHARACTER_RADIUS,
  COYOTE_SECONDS,
  GRAVITY,
  JUMP_SPEED,
  STEP_SECONDS,
  WALK_SPEED,
  groundUnder,
  platformTop,
} from "@/lib/game/motion";
import type { Vec3 } from "@/lib/hero/layout";
import { glowAt } from "@/lib/theme/atmosphere";

// How strongly the fragment and the open portal shine at night; by day the sky is bright and they
// shine less (glowAt).
const FRAGMENT_SHINE = 0.4;
const PORTAL_SHINE = 0.8;
const PORTAL_HALO = 0.35;
const PORTAL_CLOSED = "#475569";
// Where the sun stands at night (as it always has) and by day, lower and from the side.
const SUN_POSITIONS: { night: Vec3; day: Vec3 } = { night: [4, 10, 6], day: [9, 4, 4] };
// By day the course is lit by a lower, warmer sun, and its dark slate would look black against the
// bright sky: every colour of the course is mixed this far toward white then.
const DAY_TINT = 0.5;
const WHITE = new Color("#ffffff");
const COYOTE_STEPS = Math.round(COYOTE_SECONDS / STEP_SECONDS);
// Where the camera sits, relative to the character: behind and above, always the same way round.
const CAMERA_OFFSET = new Vector3(0, 5.5, 8.5);
const LOOK_OFFSET = new Vector3(0, 1, -1.5);
// A fragment can be touched again once the character has stepped this far away from it.
const FRAGMENT_REARM = FRAGMENT_REACH + 0.6;

type SceneEvents = {
  kept: readonly number[];
  isPortalOpen: boolean;
  onFragment: (fragment: number) => void;
  onPortal: () => void;
};

type WorldProps = SceneEvents & {
  level: Level;
  // How far the scene is from the night to the day.
  dayRef: RefObject<number>;
  isMotionReduced: boolean;
  onReady: () => void;
};

function bodyPosition(platform: Platform, seconds: number): [number, number, number] {
  const top = platformTop(platform, seconds);

  return [top.x, top.y - PLATFORM_THICKNESS / 2, top.z];
}

// A colour of the course at night, and the lighter one that it has by day.
function dayPair(base: string): { night: Color; day: Color } {
  return { night: new Color(base), day: new Color(base).lerp(WHITE, DAY_TINT) };
}

// The material of a platform: its colour at night, mixed toward its day colour as the day comes.
function PlatformMaterial({ color, dayRef }: { color: string; dayRef: RefObject<number> }) {
  const material = useRef<MeshStandardMaterial>(null);
  const pair = useMemo(() => dayPair(color), [color]);

  useLook(dayRef, (_, day) => {
    material.current?.color.lerpColors(pair.night, pair.day, day);
  });

  return <meshStandardMaterial ref={material} color={color} flatShading />;
}

function Fragment({ spot, dayRef }: { spot: Spot; dayRef: RefObject<number> }) {
  const mesh = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);

  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * 1.5;
    if (material.current)
      material.current.emissiveIntensity = FRAGMENT_SHINE * glowAt(dayRef.current);
  });

  return (
    <mesh ref={mesh} position={[spot.x, spot.y, spot.z]}>
      <octahedronGeometry args={[0.4, 0]} />
      <meshStandardMaterial
        ref={material}
        color={palette.warning}
        emissive={palette.warning}
        flatShading
      />
    </mesh>
  );
}

function Portal({
  spot,
  isOpen,
  dayRef,
}: {
  spot: Spot;
  isOpen: boolean;
  dayRef: RefObject<number>;
}) {
  const ring = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);
  const halo = useRef<MeshBasicMaterial>(null);
  const pair = useMemo(() => dayPair(isOpen ? palette.success : PORTAL_CLOSED), [isOpen]);

  useFrame((_, delta) => {
    if (ring.current && isOpen) ring.current.rotation.z += delta;

    const day = dayRef.current;
    const glow = glowAt(day);
    material.current?.color.lerpColors(pair.night, pair.day, day);
    if (material.current) material.current.emissiveIntensity = (isOpen ? PORTAL_SHINE : 0) * glow;
    if (halo.current) halo.current.opacity = PORTAL_HALO * glow;
  });

  return (
    <group position={[spot.x, spot.y, spot.z]}>
      <mesh ref={ring}>
        <torusGeometry args={[0.95, 0.12, 8, 6]} />
        <meshStandardMaterial
          ref={material}
          color={isOpen ? palette.success : PORTAL_CLOSED}
          emissive={isOpen ? palette.success : "#000000"}
          flatShading
        />
      </mesh>
      {isOpen && (
        <mesh>
          <circleGeometry args={[0.85, 6]} />
          <meshBasicMaterial ref={halo} color={palette.success} transparent opacity={PORTAL_HALO} />
        </mesh>
      )}
    </group>
  );
}

function World({
  level,
  dayRef,
  kept,
  isPortalOpen,
  isMotionReduced,
  onFragment,
  onPortal,
  onReady,
}: WorldProps) {
  const player = useRef<RapierRigidBody>(null);
  const figure = useRef<Group>(null);
  const movers = useRef(new Map<number, RapierRigidBody>());
  // What the physics steps read. Props reach them through `events`, which an effect keeps
  // current, so a step never sees a stale list of kept fragments.
  const events = useRef<SceneEvents>({ kept, isPortalOpen, onFragment, onPortal });
  const motion = useRef({
    steps: 0,
    coyote: 0,
    buffered: 0,
    wasJumpHeld: false,
    isOnGround: true,
    walkX: 0,
    walkZ: 0,
    // Fragments the character is standing in: they do not ask again until it steps away.
    touching: new Set<number>(),
    hasEntered: false,
    stride: 0,
    isCameraPlaced: false,
  });
  const scratch = useRef({ at: new Vector3(), eye: new Vector3(), look: new Vector3() });
  const get = useThree((three) => three.get);

  useEffect(() => {
    events.current = { kept, isPortalOpen, onFragment, onPortal };
  }, [kept, isPortalOpen, onFragment, onPortal]);

  // The physics engine has loaded by the time anything inside <Physics> mounts.
  const announce = useRef(onReady);
  useEffect(() => {
    announce.current();
  }, []);

  useBeforePhysicsStep(() => {
    const state = motion.current;
    const seconds = state.steps * STEP_SECONDS;

    // Platforms go where the step count says, so a slow frame cannot change the level.
    for (const [index, body] of movers.current) {
      const [x, y, z] = bodyPosition(level.platforms[index], seconds + STEP_SECONDS);
      body.setNextKinematicTranslation({ x, y, z });
    }

    const body = player.current;
    if (!body) return;
    const velocity = body.linvel();
    const under = groundUnder(level, seconds, body.translation());
    // Rising faster than the floor means a jump has begun, however close the floor still is.
    const ground = under && velocity.y - under.velocity.y <= 1 ? under : undefined;

    state.isOnGround = ground !== undefined;
    state.coyote = ground ? COYOTE_STEPS : Math.max(state.coyote - 1, 0);
    state.buffered =
      gameInput.jump && !state.wasJumpHeld ? COYOTE_STEPS : Math.max(state.buffered - 1, 0);
    state.wasJumpHeld = gameInput.jump;

    const walk = heading(gameInput);
    state.walkX = walk.x;
    state.walkZ = walk.z;
    let vertical = velocity.y;
    if (state.buffered > 0 && state.coyote > 0) {
      vertical = JUMP_SPEED + Math.max(ground?.velocity.y ?? 0, 0);
      state.buffered = 0;
      state.coyote = 0;
    }
    // A moving platform carries whoever stands on it.
    body.setLinvel(
      {
        x: walk.x * WALK_SPEED + (ground?.velocity.x ?? 0),
        y: vertical,
        z: walk.z * WALK_SPEED + (ground?.velocity.z ?? 0),
      },
      true,
    );
  });

  useAfterPhysicsStep(() => {
    const state = motion.current;
    state.steps += 1;
    const body = player.current;
    if (!body) return;
    const at = body.translation();

    if (at.y < level.fallLine) {
      body.setTranslation(
        { x: level.start.x, y: level.start.y + CHARACTER_HALF_HEIGHT + 0.1, z: level.start.z },
        true,
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);

      return;
    }

    const distanceTo = (spot: Spot) => Math.hypot(at.x - spot.x, at.y - spot.y, at.z - spot.z);
    for (const [index, spot] of level.fragments.entries()) {
      const distance = distanceTo(spot);
      if (distance > FRAGMENT_REARM) state.touching.delete(index);
      const isNew = distance <= FRAGMENT_REACH && !state.touching.has(index);
      if (isNew && !events.current.kept.includes(index)) {
        state.touching.add(index);
        events.current.onFragment(index);

        return;
      }
    }
    const isAtPortal = distanceTo(level.portal) <= PORTAL_REACH;
    if (events.current.isPortalOpen && !state.hasEntered && isAtPortal) {
      state.hasEntered = true;
      events.current.onPortal();
    }
  });

  useFrame((_, delta) => {
    const { camera } = get();
    const state = motion.current;
    const { at, eye, look } = scratch.current;
    const body = figure.current;
    if (!body) return;

    // The figure is drawn between physics steps, so the camera follows what is drawn.
    body.getWorldPosition(at);
    eye.copy(at).add(CAMERA_OFFSET);
    look.copy(at).add(LOOK_OFFSET);
    if (isMotionReduced || !state.isCameraPlaced) {
      camera.position.copy(eye);
      state.isCameraPlaced = true;
    } else {
      camera.position.lerp(eye, 1 - Math.exp(-6 * delta));
    }
    camera.lookAt(look);

    // The simple animation: turn towards the walk, bob on the ground, stretch in the air.
    const isWalking = state.walkX !== 0 || state.walkZ !== 0;
    if (isWalking) {
      const turn = Math.atan2(-state.walkX, -state.walkZ) - body.rotation.y;
      const shortest = Math.atan2(Math.sin(turn), Math.cos(turn));
      body.rotation.y += shortest * Math.min(delta * 12, 1);
    }
    if (isMotionReduced) return;
    state.stride = isWalking && state.isOnGround ? state.stride + delta * 14 : 0;
    const stretch = state.isOnGround ? 1 + Math.sin(state.stride) * 0.05 : 1.12;
    body.scale.y += (stretch - body.scale.y) * Math.min(delta * 14, 1);
    // Thinner when taller, so the figure keeps its volume.
    const girth = 1 / Math.sqrt(body.scale.y);
    body.scale.x = girth;
    body.scale.z = girth;
  });

  return (
    <>
      {level.platforms.map((platform, index) => (
        <RigidBody
          key={index}
          ref={(body) => {
            if (!platform.move) return;
            if (body) movers.current.set(index, body);
            else movers.current.delete(index);
          }}
          type={platform.move ? "kinematicPosition" : "fixed"}
          colliders="cuboid"
          position={bodyPosition(platform, 0)}
        >
          <mesh>
            <boxGeometry args={[platform.width, PLATFORM_THICKNESS, platform.depth]} />
            <PlatformMaterial
              color={platform.move ? palette.secondary : "#334155"}
              dayRef={dayRef}
            />
          </mesh>
        </RigidBody>
      ))}

      <RigidBody
        ref={player}
        colliders={false}
        lockRotations
        canSleep={false}
        position={[level.start.x, level.start.y + CHARACTER_HALF_HEIGHT + 0.1, level.start.z]}
      >
        <CapsuleCollider
          args={[CHARACTER_HALF_HEIGHT - CHARACTER_RADIUS, CHARACTER_RADIUS]}
          friction={0}
          restitution={0}
        />
        <group ref={figure}>
          <mesh>
            <capsuleGeometry
              args={[CHARACTER_RADIUS, 2 * (CHARACTER_HALF_HEIGHT - CHARACTER_RADIUS), 4, 12]}
            />
            <meshStandardMaterial color={palette.primary} flatShading />
          </mesh>
          {/* The face looks the way the character walks: away from the camera at first. */}
          {[-0.15, 0.15].map((x) => (
            <mesh key={x} position={[x, 0.3, -CHARACTER_RADIUS + 0.03]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshBasicMaterial color={neutrals.foreground} />
            </mesh>
          ))}
          <mesh position={[0, 0.05, CHARACTER_RADIUS]}>
            <boxGeometry args={[0.4, 0.45, 0.2]} />
            <meshStandardMaterial color={palette.warning} flatShading />
          </mesh>
        </group>
      </RigidBody>

      {level.fragments.map(
        (spot, index) =>
          !kept.includes(index) && <Fragment key={index} spot={spot} dayRef={dayRef} />,
      )}
      <Portal spot={level.portal} isOpen={isPortalOpen} dayRef={dayRef} />
    </>
  );
}

type QuestSceneProps = SceneEvents & {
  // From 1.
  level: number;
  // False during a question, a pause or a win: the physics stops and the canvas draws on demand.
  isRunning: boolean;
  isMotionReduced: boolean;
  // Called once the physics engine has loaded and the level is in place.
  onReady: () => void;
};

export function QuestScene({ level, isRunning, ...world }: QuestSceneProps) {
  const data = levelAt(level);
  const dayRef = useDayRef();
  const glow = useGlowTexture();

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isRunning ? "always" : "demand"}
      camera={{
        fov: 50,
        position: [
          data.start.x + CAMERA_OFFSET.x,
          data.start.y + CAMERA_OFFSET.y,
          data.start.z + CAMERA_OFFSET.z,
        ],
      }}
    >
      {/* The sky, the fog and the light follow the page's theme in place: nothing is rebuilt. */}
      <DayEasing dayRef={dayRef} />
      <SkyBackdrop dayRef={dayRef} />
      <SkyFog dayRef={dayRef} />
      <Dome dayRef={dayRef} glow={glow} />
      <SceneLights dayRef={dayRef} ambient={0.7} sun={2.5} sunPositions={SUN_POSITIONS} />
      <Suspense fallback={null}>
        {/* A fixed step: the game plays the same at 30 and at 144 frames a second. */}
        <Physics key={level} gravity={[0, -GRAVITY, 0]} timeStep={STEP_SECONDS} paused={!isRunning}>
          <World level={data} dayRef={dayRef} {...world} />
        </Physics>
      </Suspense>
    </Canvas>
  );
}

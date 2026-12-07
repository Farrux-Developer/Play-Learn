"use client";

import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BallCollider,
  CapsuleCollider,
  CuboidCollider,
  Physics,
  type RapierRigidBody,
  RigidBody,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
} from "@react-three/rapier";
import { type RefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { type Group, type Mesh, Vector3 } from "three";
import {
  DayEasing,
  Dome,
  SceneLights,
  SkyBackdrop,
  SkyFog,
  useDayRef,
  useGlowTexture,
} from "@/components/three/atmosphere";
import { Bloom } from "@/components/three/code-islands/bloom";
import { IslandPlatform, Pond } from "@/components/three/code-islands/islands";
import { Burst, Dust, Fireflies } from "@/components/three/code-islands/particles";
import {
  BugMonster,
  KnowledgeModule,
  Plate,
  Portal,
  PushBlock,
} from "@/components/three/code-islands/pieces";
import { type Gait, Robot } from "@/components/three/code-islands/robot";
import { CloudPuffs, CloudSea } from "@/components/three/code-islands/sky";
import { ToonContext, useToonRamp } from "@/components/three/code-islands/toon";
import { type Biome, biomeOf } from "@/lib/game/biomes";
import { gameInput, gameStick, heading } from "@/lib/game/input";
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
  surfaceBelow,
} from "@/lib/game/motion";
import type { Paint } from "@/lib/game/rewards";
import { rulesOf } from "@/lib/game/session";
import {
  BLOCK_SIZE,
  BOSS_REACH,
  BRIDGE_DROP,
  MODULE_REACH,
  PLATFORM_THICKNESS,
  PORTAL_REACH,
  type Platform,
  type Spot,
  type Stage,
  isOnPlate,
  stageAt,
} from "@/lib/game/stages";
import type { Vec3 } from "@/lib/hero/layout";

// Where the sun stands at night and by day, lower and from the side.
const SUN_POSITIONS: { night: Vec3; day: Vec3 } = { night: [4, 10, 6], day: [9, 4, 4] };
const COYOTE_STEPS = Math.round(COYOTE_SECONDS / STEP_SECONDS);
// Where the camera sits, relative to the robot: behind and above, always the same way round.
const CAMERA_OFFSET = new Vector3(0, 5.2, 8);
const LOOK_OFFSET = new Vector3(0, 1, -1.5);
// A module, or the boss, can be touched again once the robot has stepped this far away from it.
const REARM = 0.7;
// Seconds the bridge takes to rise.
const BRIDGE_SECONDS = 1.2;
// The quality the scene starts at, and what each step down turns off: bloom first, then the
// fireflies and the sharper pixel ratio.
const QUALITY_DPR: readonly [number, number][] = [
  [1, 1],
  [1, 1.25],
  [1, 1.5],
];

type SceneEvents = {
  kept: readonly number[];
  isBossAwake: boolean;
  isPortalOpen: boolean;
  onModule: (index: number) => void;
  onBoss: () => void;
  onPortal: () => void;
  onBridge: (isUp: boolean) => void;
};

type WorldProps = SceneEvents & {
  stage: Stage;
  biome: Biome;
  bossHits: number;
  bossPhases: number;
  dayRef: RefObject<number>;
  isMotionReduced: boolean;
  hasEffects: boolean;
  paint: Paint;
  verdict: "right" | "wrong" | null;
  verdicts: number;
  onReady: () => void;
};

function bodyPosition(platform: Platform, seconds: number): [number, number, number] {
  const top = platformTop(platform, seconds);

  return [top.x, top.y - PLATFORM_THICKNESS / 2, top.z];
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

function World({
  stage,
  biome,
  bossHits,
  bossPhases,
  dayRef,
  isMotionReduced,
  hasEffects,
  paint,
  verdict,
  verdicts,
  onReady,
  ...props
}: WorldProps) {
  const { kept, isBossAwake, isPortalOpen, onModule, onBoss, onPortal, onBridge } = props;
  const player = useRef<RapierRigidBody>(null);
  const figure = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const block = useRef<RapierRigidBody>(null);
  const bridge = useRef<RapierRigidBody>(null);
  const movers = useRef(new Map<number, RapierRigidBody>());
  const glow = useGlowTexture();
  const clock = useThree((three) => three.clock);
  const get = useThree((three) => three.get);
  const puzzle = stage.puzzle;
  const boss = stage.boss;
  const isBossBeaten = bossPhases > 0 && bossHits >= bossPhases;
  const [isBridgeUp, setIsBridgeUp] = useState(false);
  const [isBridgeSolid, setIsBridgeSolid] = useState(false);
  // What the physics steps read. Props reach them through `events`, which an effect keeps
  // current, so a step never sees a stale list of kept modules.
  const events = useRef<SceneEvents>({ ...props });
  const motion = useRef({
    steps: 0,
    coyote: 0,
    buffered: 0,
    wasJumpHeld: false,
    isOnGround: true,
    walkX: 0,
    walkZ: 0,
    touching: new Set<number>(),
    isTouchingBoss: false,
    hasEntered: false,
    isBridgeUp: false,
    bridgeRise: 0,
    isCameraPlaced: false,
  });
  const gait = useRef<Gait>({ pace: 0, isOnGround: true });
  const feet = useRef({ x: 0, y: 0, z: 0, isKicking: false, landed: false });
  const burstAt = useRef<number | null>(null);
  const scratch = useRef({ at: new Vector3(), eye: new Vector3(), look: new Vector3() });

  useEffect(() => {
    events.current = { kept, isBossAwake, isPortalOpen, onModule, onBoss, onPortal, onBridge };
  }, [kept, isBossAwake, isPortalOpen, onModule, onBoss, onPortal, onBridge]);

  // The physics engine has loaded by the time anything inside <Physics> mounts.
  const announce = useRef(onReady);
  useEffect(() => {
    announce.current();
  }, []);

  // Beaten, the boss bursts.
  useEffect(() => {
    if (isBossBeaten && burstAt.current === null) burstAt.current = clock.elapsedTime;
  }, [isBossBeaten, clock]);

  const isSolid = (index: number) => index !== puzzle?.bridge || motion.current.bridgeRise >= 1;

  useBeforePhysicsStep(() => {
    const state = motion.current;
    const seconds = state.steps * STEP_SECONDS;

    // Platforms go where the step count says, so a slow frame cannot change the stage.
    for (const [index, body] of movers.current) {
      const [x, y, z] = bodyPosition(stage.platforms[index], seconds + STEP_SECONDS);
      body.setNextKinematicTranslation({ x, y, z });
    }
    if (puzzle && bridge.current && state.isBridgeUp && state.bridgeRise < 1) {
      state.bridgeRise = Math.min(state.bridgeRise + STEP_SECONDS / BRIDGE_SECONDS, 1);
      const [x, y, z] = bodyPosition(stage.platforms[puzzle.bridge], 0);
      bridge.current.setNextKinematicTranslation({
        x,
        y: y - BRIDGE_DROP * (1 - easeOut(state.bridgeRise)),
        z,
      });
      if (state.bridgeRise >= 1) setIsBridgeSolid(true);
    }

    const body = player.current;
    if (!body) return;
    const velocity = body.linvel();
    const under = groundUnder(stage, seconds, body.translation(), isSolid);
    // Rising faster than the floor means a jump has begun, however close the floor still is.
    const ground = under && velocity.y - under.velocity.y <= 1 ? under : undefined;

    if (ground && !state.isOnGround) feet.current.landed = hasEffects && !isMotionReduced;
    state.isOnGround = ground !== undefined;
    state.coyote = ground ? COYOTE_STEPS : Math.max(state.coyote - 1, 0);
    state.buffered =
      gameInput.jump && !state.wasJumpHeld ? COYOTE_STEPS : Math.max(state.buffered - 1, 0);
    state.wasJumpHeld = gameInput.jump;

    const walk = heading(gameInput, gameStick);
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

    if (puzzle && block.current) {
      const cube = block.current.translation();
      if (cube.y < stage.fallLine) {
        block.current.setTranslation(
          { x: puzzle.block.x, y: puzzle.block.y + BLOCK_SIZE / 2 + 0.05, z: puzzle.block.z },
          true,
        );
        block.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
      } else if (
        !state.isBridgeUp &&
        isOnPlate(puzzle, { x: cube.x, y: cube.y - BLOCK_SIZE / 2, z: cube.z })
      ) {
        // The bridge stays up once raised: the stage never takes it back.
        state.isBridgeUp = true;
        setIsBridgeUp(true);
        events.current.onBridge(true);
      }
    }

    const body = player.current;
    if (!body) return;
    const at = body.translation();

    if (at.y < stage.fallLine) {
      body.setTranslation(
        { x: stage.start.x, y: stage.start.y + CHARACTER_HALF_HEIGHT + 0.1, z: stage.start.z },
        true,
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);

      return;
    }

    const distanceTo = (spot: Spot) => Math.hypot(at.x - spot.x, at.y - spot.y, at.z - spot.z);
    for (const [index, spot] of stage.modules.entries()) {
      const distance = distanceTo(spot);
      if (distance > MODULE_REACH + REARM) state.touching.delete(index);
      const isNew = distance <= MODULE_REACH && !state.touching.has(index);
      if (isNew && !events.current.kept.includes(index)) {
        state.touching.add(index);
        events.current.onModule(index);

        return;
      }
    }
    if (boss) {
      const distance = Math.hypot(at.x - boss.x, at.z - boss.z);
      if (distance > BOSS_REACH + REARM) state.isTouchingBoss = false;
      if (events.current.isBossAwake && distance <= BOSS_REACH && !state.isTouchingBoss) {
        state.isTouchingBoss = true;
        events.current.onBoss();

        return;
      }
    }
    const isAtPortal = distanceTo(stage.portal) <= PORTAL_REACH;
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

    // Turn towards the walk.
    const pace = Math.min(Math.hypot(state.walkX, state.walkZ), 1);
    if (pace > 0.05) {
      const turn = Math.atan2(-state.walkX, -state.walkZ) - body.rotation.y;
      const shortest = Math.atan2(Math.sin(turn), Math.cos(turn));
      body.rotation.y += shortest * Math.min(delta * 12, 1);
    }
    gait.current.pace = pace;
    gait.current.isOnGround = state.isOnGround;

    const footY = at.y - CHARACTER_HALF_HEIGHT;
    Object.assign(feet.current, {
      x: at.x,
      y: footY,
      z: at.z,
      isKicking: hasEffects && !isMotionReduced && state.isOnGround && pace > 0.3,
    });

    // The shadow lies on whatever is below, smaller and fainter the higher the robot is.
    if (shadow.current) {
      const seconds = state.steps * STEP_SECONDS;
      const floor = surfaceBelow(stage, seconds, { x: at.x, y: footY, z: at.z }, isSolid);
      shadow.current.visible = floor !== undefined;
      if (floor !== undefined) {
        const height = Math.max(footY - floor, 0);
        shadow.current.position.set(at.x, floor + 0.02, at.z);
        shadow.current.scale.setScalar(Math.max(1.1 - height * 0.15, 0.4));
      }
    }
  });

  const area = useMemo(() => {
    const xs = stage.platforms.map((platform) => platform.x);
    const zs = stage.platforms.map((platform) => platform.z);

    return {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      z: (Math.min(...zs) + Math.max(...zs)) / 2,
      width: Math.max(...xs) - Math.min(...xs) + 6,
      depth: Math.max(...zs) - Math.min(...zs) + 6,
      top: Math.min(...stage.platforms.map((platform) => platform.top)),
    };
  }, [stage]);

  return (
    <>
      {stage.platforms.map((platform, index) => {
        const isBridge = index === puzzle?.bridge;
        const [x, y, z] = bodyPosition(platform, 0);

        return (
          <RigidBody
            key={index}
            ref={(body) => {
              if (isBridge) {
                bridge.current = body;

                return;
              }
              if (!platform.move) return;
              if (body) movers.current.set(index, body);
              else movers.current.delete(index);
            }}
            type={platform.move || isBridge ? "kinematicPosition" : "fixed"}
            colliders={false}
            position={isBridge ? [x, y - BRIDGE_DROP, z] : [x, y, z]}
          >
            <CuboidCollider
              args={[platform.width / 2, PLATFORM_THICKNESS / 2, platform.depth / 2]}
              sensor={isBridge && !isBridgeSolid}
            />
            <IslandPlatform
              platform={platform}
              index={index}
              biome={biome}
              isMover={platform.move !== undefined || isBridge}
              dayRef={dayRef}
            />
          </RigidBody>
        );
      })}
      <Pond platform={stage.platforms[0]} dayRef={dayRef} isMoving={hasEffects} />

      {puzzle && (
        <>
          <Plate spot={puzzle.plate} isPressed={isBridgeUp} />
          <RigidBody
            ref={block}
            colliders={false}
            lockRotations
            linearDamping={1.5}
            position={[puzzle.block.x, puzzle.block.y + BLOCK_SIZE / 2 + 0.05, puzzle.block.z]}
          >
            <CuboidCollider
              args={[BLOCK_SIZE / 2, BLOCK_SIZE / 2, BLOCK_SIZE / 2]}
              friction={0.4}
              density={2}
            />
            <PushBlock size={BLOCK_SIZE} rock={biome.rock} glowColor={biome.glow} />
          </RigidBody>
        </>
      )}

      {boss && (
        <>
          {!isBossBeaten && (
            <RigidBody type="fixed" colliders={false} position={[boss.x, boss.y + 0.9, boss.z]}>
              <BallCollider args={[1]} />
            </RigidBody>
          )}
          <BugMonster
            spot={boss}
            color={biome.cliff}
            isAwake={isBossAwake}
            hits={bossHits}
            phases={bossPhases}
            burstAt={burstAt}
            isMotionReduced={isMotionReduced}
          />
          <Burst
            at={{ x: boss.x, y: boss.y + 1, z: boss.z }}
            color={biome.glow}
            startedAt={burstAt}
          />
        </>
      )}

      <RigidBody
        ref={player}
        colliders={false}
        lockRotations
        canSleep={false}
        position={[stage.start.x, stage.start.y + CHARACTER_HALF_HEIGHT + 0.1, stage.start.z]}
      >
        <CapsuleCollider
          args={[CHARACTER_HALF_HEIGHT - CHARACTER_RADIUS, CHARACTER_RADIUS]}
          friction={0}
          restitution={0}
        />
        <group ref={figure}>
          <Robot
            paint={paint}
            gait={gait}
            verdict={verdict}
            verdicts={verdicts}
            isMotionReduced={isMotionReduced}
          />
        </group>
      </RigidBody>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.55, 20]} />
        <meshBasicMaterial
          map={glow}
          color={biome.shadow}
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </mesh>
      {hasEffects && !isMotionReduced && <Dust source={feet} color={biome.grass} />}

      {stage.modules.map(
        (spot, index) =>
          !kept.includes(index) && (
            <KnowledgeModule key={index} spot={spot} glow={glow} dayRef={dayRef} />
          ),
      )}
      <Portal spot={stage.portal} isOpen={isPortalOpen} glow={glow} dayRef={dayRef} />
      {hasEffects && <Fireflies dayRef={dayRef} color={biome.sparks} area={area} />}
    </>
  );
}

// Which island is drawn, and at what quality, written on the canvas: how a test sees them.
function CanvasMarks({ island, quality }: { island: string; quality: number }) {
  const canvas = useThree((three) => three.gl.domElement);

  useEffect(() => {
    canvas.setAttribute("data-island", island);
    canvas.setAttribute("data-quality", String(quality));
  }, [canvas, island, quality]);

  return null;
}

type CodeIslandsSceneProps = SceneEvents & {
  island: string;
  // From 1.
  stage: number;
  bossHits: number;
  // False during a challenge, a pause or a win: the physics stops.
  isRunning: boolean;
  // False when nothing on screen moves: the canvas draws only when asked.
  isDrawing: boolean;
  isMotionReduced: boolean;
  hasEffects: boolean;
  paint: Paint;
  verdict: "right" | "wrong" | null;
  verdicts: number;
  // Called once the physics engine has loaded and the stage is in place.
  onReady: () => void;
};

export function CodeIslandsScene({
  island,
  stage,
  isRunning,
  isDrawing,
  hasEffects,
  ...world
}: CodeIslandsSceneProps) {
  const data = stageAt(stage);
  const biome = biomeOf(island);
  const dayRef = useDayRef();
  const glow = useGlowTexture();
  const ramp = useToonRamp();
  const toon = useMemo(() => ({ ramp, dayRef }), [ramp, dayRef]);
  const [quality, setQuality] = useState(QUALITY_DPR.length - 1);
  const centre = useMemo(
    () => ({
      x: data.platforms.reduce((sum, platform) => sum + platform.x, 0) / data.platforms.length,
      z: data.platforms.reduce((sum, platform) => sum + platform.z, 0) / data.platforms.length,
    }),
    [data],
  );

  return (
    <Canvas
      dpr={QUALITY_DPR[quality]}
      frameloop={isDrawing ? "always" : "demand"}
      performance={{ min: 0.6 }}
      camera={{
        fov: 50,
        position: [
          data.start.x + CAMERA_OFFSET.x,
          data.start.y + CAMERA_OFFSET.y,
          data.start.z + CAMERA_OFFSET.z,
        ],
      }}
    >
      <ToonContext value={toon}>
        <CanvasMarks island={island} quality={quality} />
        {/* The sky, the fog and the light follow the page's theme in place: nothing is rebuilt. */}
        <DayEasing dayRef={dayRef} />
        <SkyBackdrop dayRef={dayRef} />
        <SkyFog dayRef={dayRef} />
        <Dome dayRef={dayRef} glow={glow} />
        <SceneLights dayRef={dayRef} ambient={0.35} sun={2.2} sunPositions={SUN_POSITIONS} />
        {/* Light from the biome's sky above and its ground below: shading takes its colours. */}
        <hemisphereLight args={[biome.hemisphere.sky, biome.hemisphere.ground, 1.1]} />
        {/* Quality steps down when the frame rate falls, and back up when it recovers. */}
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
        <AdaptiveDpr pixelated />
        <CloudSea dayRef={dayRef} height={data.fallLine - 4} isMoving={hasEffects} />
        <CloudPuffs centre={centre} isMoving={hasEffects} />
        <Suspense fallback={null}>
          {/* A fixed step: the game plays the same at 30 and at 144 frames a second. */}
          <Physics
            key={`${island}-${String(stage)}`}
            gravity={[0, -GRAVITY, 0]}
            timeStep={STEP_SECONDS}
            paused={!isRunning}
          >
            <World
              stage={data}
              biome={biome}
              bossPhases={rulesOf(stage).bossPhases}
              dayRef={dayRef}
              hasEffects={hasEffects && quality > 0}
              {...world}
            />
          </Physics>
        </Suspense>
        {hasEffects && quality === QUALITY_DPR.length - 1 && <Bloom />}
      </ToonContext>
    </Canvas>
  );
}

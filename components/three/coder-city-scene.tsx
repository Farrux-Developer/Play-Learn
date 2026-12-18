"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, type CanvasProps, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
  Object3D,
  type Points,
  SphereGeometry,
} from "three";
import { DayEasing, SceneLights, useDayRef } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { LazyEffects } from "@/components/three/kit/lazy-effects";
import { islandColors, palette } from "@/lib/design-tokens";
import type { Building, CityModel } from "@/lib/games/city/model";
import { FIREFLY, shade } from "@/lib/games/city/paint";
import { type Part, SHAPES, type Shape, type Posed, partsOf } from "@/lib/games/city/parts";
import { ISLAND_DEPTH, ISLAND_MARGIN, VIEW_WIDTH, type Vec3, camera } from "@/lib/games/city/view";

// Coder City in 3D: the island, the plot with its neon rim, and every building, drawn with one
// InstancedMesh per shape (lib/games/city/parts.ts) and updated in place each frame, so nothing is
// rebuilt while the learner types. A building rises out of the ground when it first appears,
// moves as slowly as its CSS transition says, and falls when it stands off the plot. No light casts
// a shadow. The camera is the picture's (lib/games/city/view.ts); a success sends it once round the
// city. Decoration: the page says in words what the city holds.

const CAPACITY = 160;
const ORBIT_SECONDS = 5;
const FALL_SECONDS = 2.5;
const GRAVITY = 9;
const QUALITY_DPR: readonly [number, number][] = [
  [1, 1],
  [1, 1.5],
];
// How much brighter than white a glowing piece is, for the bloom to catch it.
const GLOW = 2.2;

const paint = islandColors.web;

function grounded(geometry: BufferGeometry): BufferGeometry {
  return geometry.translate(0, 0.5, 0);
}

function useGeometries(): Record<Shape, BufferGeometry> {
  return useMemo(
    () => ({
      box: grounded(new BoxGeometry(1, 1, 1)),
      cylinder: grounded(new CylinderGeometry(0.5, 0.5, 1, 18)),
      dome: new SphereGeometry(0.5, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2),
      cone: grounded(new ConeGeometry(0.5, 1, 7)),
      glowBox: grounded(new BoxGeometry(1, 1, 1)),
      glowCylinder: grounded(new CylinderGeometry(0.5, 0.5, 1, 18)),
      bulb: new SphereGeometry(0.5, 10, 8),
    }),
    [],
  );
}

const isGlowing = (shape: Shape) =>
  shape === "glowBox" || shape === "glowCylinder" || shape === "bulb";

// The back-out ease of a building rising out of the ground: it overshoots a little and settles.
function riseEase(t: number): number {
  const c = 1.4;
  const p = t - 1;

  return 1 + (c + 1) * p * p * p + c * p * p;
}

type Animated = {
  target: Building;
  pose: Posed;
  wall: Color;
  glow: Color;
  rise: number;
  fall: number;
};

const eased = ["x", "z", "width", "depth", "base", "height", "turn", "round"] as const;

type BuildingsProps = {
  model: CityModel;
  still: boolean;
  targets: readonly string[];
  onTarget: (index: number) => void;
};

function Buildings({ model, still, targets, onTarget }: BuildingsProps) {
  const geometries = useGeometries();
  const meshes = useRef<Partial<Record<Shape, InstancedMesh | null>>>({});
  const owners = useRef<Record<Shape, string[]>>(
    Object.fromEntries(SHAPES.map((shape) => [shape, []])) as unknown as Record<Shape, string[]>,
  );
  const animated = useRef(new Map<string, Animated>());
  // Whether the pieces must be written again: the model changed, or something is still moving.
  const dirty = useRef(true);
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const dummy = useMemo(() => new Object3D(), []);
  const colour = useMemo(() => new Color(), []);

  // The model changed: every building gets its new target, new ones start in the ground.
  useEffect(() => {
    const next = new Map<string, Animated>();
    for (const building of model.buildings) {
      const known = animated.current.get(building.key);
      if (known) {
        known.target = building;
        if (!building.falls) known.fall = 0;
        next.set(building.key, known);
      } else {
        next.set(building.key, {
          target: building,
          pose: { ...building },
          wall: new Color(building.wall ?? "#000000"),
          glow: new Color(building.glow ?? "#000000"),
          rise: still ? 1 : 0,
          fall: 0,
        });
      }
    }
    animated.current = next;
    dirty.current = true;
    invalidate();
  }, [model, still, invalidate]);

  useFrame((_, delta) => {
    // A still city costs nothing per frame: its pieces stay where they were written.
    if (!dirty.current) return;
    const dt = Math.min(delta, 0.05);
    let isMoving = false;
    const counts = Object.fromEntries(SHAPES.map((shape) => [shape, 0])) as Record<Shape, number>;
    const write = (part: Part, drop: number, tumble: number) => {
      const mesh = meshes.current[part.shape];
      const index = counts[part.shape];
      if (!mesh || index >= CAPACITY) return;
      dummy.position.set(part.x, part.y - drop, part.z);
      dummy.rotation.set(tumble, part.turn, tumble * 0.6);
      dummy.scale.set(
        Math.max(part.sx, 1e-4),
        Math.max(part.shape === "dome" ? part.sy * 2 : part.sy, 1e-4),
        Math.max(part.sz, 1e-4),
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      colour.set(part.colour);
      if (isGlowing(part.shape)) colour.multiplyScalar(GLOW);
      mesh.setColorAt(index, colour);
      owners.current[part.shape][index] = part.owner;
      counts[part.shape] = index + 1;
    };

    for (const item of animated.current.values()) {
      const { target, pose } = item;
      const k = still || target.ease <= 0 ? 1 : 1 - Math.exp((-dt * 3) / target.ease);
      for (const field of eased) {
        const gap = target[field] - pose[field];
        if (Math.abs(gap) > 1e-3) isMoving = true;
        pose[field] = Math.abs(gap) > 1e-3 ? pose[field] + gap * k : target[field];
      }
      pose.kind = target.kind;
      pose.isOn = target.isOn;
      for (const [now, wanted] of [
        [item.wall, target.wall],
        [item.glow, target.glow],
      ] as const) {
        colour.set(wanted ?? "#000000");
        if (now.getHex() === colour.getHex()) continue;
        now.lerp(colour, k);
        // Close enough to the eye: the lerp alone would never quite arrive.
        if (
          Math.abs(now.r - colour.r) + Math.abs(now.g - colour.g) + Math.abs(now.b - colour.b) <
          0.01
        )
          now.copy(colour);
        isMoving = true;
      }
      pose.wall = target.wall === null ? null : `#${item.wall.getHexString()}`;
      pose.glow = target.glow === null ? null : `#${item.glow.getHexString()}`;
      if (item.rise < 1) {
        item.rise = Math.min(1, item.rise + dt * 1.6);
        isMoving = true;
      }
      if (target.falls && item.fall < FALL_SECONDS) {
        item.fall = still ? FALL_SECONDS : item.fall + dt;
        isMoving = true;
      }
      if (item.fall >= FALL_SECONDS) continue;
      const drop = (GRAVITY / 2) * item.fall * item.fall;
      for (const part of partsOf(pose, riseEase(item.rise))) write(part, drop, item.fall * 1.5);
    }

    for (const shape of SHAPES) {
      const mesh = meshes.current[shape];
      if (!mesh) continue;
      mesh.count = counts[shape];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    dirty.current = isMoving;
    if (isMoving) invalidate();
  });

  const ownerOf = (event: ThreeEvent<PointerEvent | MouseEvent>, shape: Shape) =>
    event.instanceId === undefined ? undefined : owners.current[shape][event.instanceId];

  return (
    <>
      {SHAPES.map((shape) => (
        <instancedMesh
          key={shape}
          ref={(mesh) => {
            meshes.current[shape] = mesh;
          }}
          args={[geometries[shape], undefined, CAPACITY]}
          frustumCulled={false}
          onClick={(event) => {
            const index = targets.indexOf(ownerOf(event, shape) ?? "");
            if (index === -1) return;
            event.stopPropagation();
            onTarget(index);
          }}
          onPointerMove={(event) => {
            const isTarget = targets.includes(ownerOf(event, shape) ?? "");
            assign(canvas.style, { cursor: isTarget ? "pointer" : "" });
          }}
          onPointerOut={() => {
            assign(canvas.style, { cursor: "" });
          }}
        >
          {isGlowing(shape) ? (
            <meshBasicMaterial toneMapped={false} />
          ) : (
            <meshLambertMaterial flatShading />
          )}
        </instancedMesh>
      ))}
    </>
  );
}

// The island under the plot, as wide as the plot is now, with the plot's neon rim.
function Island({ model, still }: { model: CityModel; still: boolean }) {
  const top = useRef<Mesh>(null);
  const rock = useRef<Mesh>(null);
  const ground = useRef<Mesh>(null);
  const rim = useRef<Mesh>(null);
  const size = useRef({ width: model.width, depth: model.depth });
  const invalidate = useThree((state) => state.invalidate);

  useFrame((_, delta) => {
    const k = still ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 4);
    const now = size.current;
    now.width += (model.width - now.width) * k;
    now.depth += (model.depth - now.depth) * k;
    if (Math.abs(model.width - now.width) > 1e-3) invalidate();
    top.current?.scale.set(
      now.width + ISLAND_MARGIN * 2,
      ISLAND_DEPTH,
      now.depth + ISLAND_MARGIN * 2,
    );
    rock.current?.scale.set(
      (now.width + ISLAND_MARGIN) * 0.95,
      3.4,
      (now.depth + ISLAND_MARGIN) * 0.95,
    );
    ground.current?.scale.set(now.width, 0.04, now.depth);
    rim.current?.scale.set(now.width + 0.24, 0.03, now.depth + 0.24);
  });

  const glowRim = useMemo(() => new Color(palette.primary).multiplyScalar(GLOW), []);
  const slab = useMemo(() => grounded(new BoxGeometry(1, 1, 1)), []);
  const spike = useMemo(() => grounded(new ConeGeometry(0.7, 1, 7)), []);

  return (
    <group>
      <mesh ref={top} geometry={slab} position={[0, -ISLAND_DEPTH, 0]}>
        <meshLambertMaterial color={paint.top} flatShading />
      </mesh>
      <mesh ref={rock} geometry={spike} position={[0, -ISLAND_DEPTH, 0]} rotation={[Math.PI, 0, 0]}>
        <meshLambertMaterial color={paint.rock} flatShading />
      </mesh>
      <mesh ref={rim} geometry={slab} position={[0, -0.005, 0]}>
        <meshBasicMaterial color={glowRim} toneMapped={false} />
      </mesh>
      <mesh ref={ground} geometry={slab}>
        <meshLambertMaterial color={shade(paint.top, 0.8)} flatShading />
      </mesh>
    </group>
  );
}

// Fireflies drifting round the island.
function Fireflies({ count = 48 }: { count?: number }) {
  const points = useRef<Points>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;
        return {
          angle,
          radius: 9 + ((index * 37) % 10) * 0.6,
          height: 0.6 + ((index * 53) % 7) * 0.5,
        };
      }),
    [count],
  );
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const colour = useMemo(() => new Color(FIREFLY).multiplyScalar(GLOW), []);

  useFrame(() => {
    const time = performance.now() / 1000;
    seeds.forEach((seed, index) => {
      const angle = seed.angle + time * 0.05;
      positions[index * 3] = Math.cos(angle) * seed.radius * 1.2;
      positions[index * 3 + 1] = seed.height + Math.sin(time * 0.8 + index) * 0.3;
      positions[index * 3 + 2] = Math.sin(angle) * seed.radius * 0.8;
    });
    const attribute = points.current?.geometry.getAttribute("position");
    if (attribute) attribute.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={colour}
        size={3}
        sizeAttenuation={false}
        toneMapped={false}
        transparent
        opacity={0.85}
      />
    </points>
  );
}

// The Chaos Troll on the island's far edge: it jumps whenever it strikes.
function Troll({ level, model, still }: { level: number; model: CityModel; still: boolean }) {
  const group = useRef<Group>(null);
  const jump = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const eye = useMemo(() => new Color(palette.destructive).multiplyScalar(GLOW), []);

  useEffect(() => {
    if (level > 0 && !still) {
      jump.current = 0.7;
      invalidate();
    }
  }, [level, still, invalidate]);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    jump.current = Math.max(0, jump.current - Math.min(delta, 0.05));
    const t = jump.current / 0.7;
    node.position.set(-model.width / 2 - 0.2, Math.sin(t * Math.PI) * 1.2, -model.depth / 2 - 0.4);
    if (jump.current > 0) invalidate();
  });

  return (
    <group ref={group} scale={1.3}>
      <mesh position={[0, 0.7, 0]}>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshLambertMaterial color="#4d7c0f" flatShading />
      </mesh>
      <mesh position={[0, 1.45, 0.1]}>
        <icosahedronGeometry args={[0.42, 0]} />
        <meshLambertMaterial color="#65a30d" flatShading />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <mesh key={x} position={[x, 1.52, 0.45]}>
          <sphereGeometry args={[0.08, 8, 6]} />
          <meshBasicMaterial color={eye} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

// The camera at the picture's place, as wide as the canvas; once round the city on a success.
function Lens({ orbit, still }: { orbit: number; still: boolean }) {
  const view = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const started = useRef<number | null>(null);
  const offset = useMemo<Vec3>(
    () => [
      camera.position[0] - camera.target[0],
      camera.position[1] - camera.target[1],
      camera.position[2] - camera.target[2],
    ],
    [],
  );

  useEffect(() => {
    if (orbit > 0 && !still) {
      started.current = performance.now();
      invalidate();
    }
  }, [orbit, still, invalidate]);

  useFrame(() => {
    let angle = 0;
    if (started.current !== null) {
      const t = Math.min(1, (performance.now() - started.current) / 1000 / ORBIT_SECONDS);
      angle = (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2) * Math.PI * 2;
      if (t >= 1) started.current = null;
      else invalidate();
    }
    const [x, y, z] = offset;
    const [tx, ty, tz] = camera.target;
    view.position.set(
      tx + x * Math.cos(angle) + z * Math.sin(angle),
      ty + y,
      tz - x * Math.sin(angle) + z * Math.cos(angle),
    );
    view.lookAt(tx, ty, tz);
    assign(view, { zoom: width / VIEW_WIDTH });
    view.updateProjectionMatrix();
  });

  return null;
}

function Lifecycle({ onReady, onFail }: { onReady: () => void; onFail: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  const frames = useRef(0);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onFail);

    return () => {
      canvas.removeEventListener("webglcontextlost", onFail);
    };
  }, [canvas, onFail]);

  useFrame(() => {
    frames.current += 1;
    // When the second frame starts, the first one is on screen.
    if (frames.current === 2) onReady();
  });

  return null;
}

export type CoderCitySceneProps = {
  model: CityModel;
  frameloop: NonNullable<CanvasProps["frameloop"]>;
  // The bloom, the tilt-shift and the fireflies: the lobby's effects switch.
  hasEffects: boolean;
  // Under prefers-reduced-motion: nothing eases, rises, falls or circles.
  still: boolean;
  // Grows by one on every success: the camera circles the city.
  orbit: number;
  // The keys of the buildings a click acts on, in the order of the mission's targets.
  targets: readonly string[];
  onTarget: (index: number) => void;
  // The Chaos Troll's attack level, on the boss's mission.
  troll?: number;
  onReady: () => void;
  onFail: () => void;
};

export function CoderCityScene({
  model,
  frameloop,
  hasEffects,
  still,
  orbit,
  targets,
  onTarget,
  troll,
  onReady,
  onFail,
}: CoderCitySceneProps) {
  const dayRef = useDayRef();
  const [quality, setQuality] = useState(QUALITY_DPR.length - 1);
  const isLively = hasEffects && !still && quality === QUALITY_DPR.length - 1;

  return (
    <Canvas
      orthographic
      dpr={QUALITY_DPR[quality]}
      frameloop={frameloop}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [...camera.position], near: 1, far: 200, zoom: 20 }}
      style={{ touchAction: "pan-y" }}
    >
      <Lens orbit={orbit} still={still} />
      <DayEasing dayRef={dayRef} />
      <SceneLights
        dayRef={dayRef}
        ambient={0.9}
        sun={1.8}
        sunPositions={{ night: [-6, 14, 8], day: [8, 16, 6] }}
      />
      <hemisphereLight args={[palette.primary, paint.rock, 0.6]} />
      <Island model={model} still={still} />
      <Buildings model={model} still={still} targets={targets} onTarget={onTarget} />
      {troll !== undefined && <Troll level={troll} model={model} still={still} />}
      {isLively && <Fireflies />}
      <Lifecycle onReady={onReady} onFail={onFail} />
      {frameloop === "always" && (
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => {
            setQuality(0);
          }}
          onIncline={() => {
            setQuality(QUALITY_DPR.length - 1);
          }}
          onFallback={() => {
            setQuality(0);
          }}
        />
      )}
      {isLively && <LazyEffects tiltShift />}
    </Canvas>
  );
}

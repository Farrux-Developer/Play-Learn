"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  type Group,
  IcosahedronGeometry,
  type InstancedMesh,
  type Mesh,
  Object3D,
  SphereGeometry,
} from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { GroundIsland, Landmark } from "@/components/three/kit/diorama";
import { GameStage } from "@/components/three/kit/game-stage";
import { Instances, type Item, useModel } from "@/components/three/kit/instances";
import { type LabelPoint, LabelTracker } from "@/components/three/kit/labels";
import { useToon } from "@/components/three/kit/toon";
import type { Building, CityModel } from "@/lib/games/city/model";
import { FRAME, LINE, PLOT } from "@/lib/games/city/paint";
import { type Part, SHAPES, type Shape, type Posed, partsOf } from "@/lib/games/city/parts";
import { ISLAND_RADIUS, cityFraming } from "@/lib/games/city/view";
import { firTree, ringPlanting, roundTree } from "@/lib/games/forest/models";
import { mulberry32 } from "@/lib/random";

// Coder City in 3D, on the games' shared stage (components/three/kit/game-stage.tsx): the Web
// island with its grove and its blue-domed neighbour, the plot in its wooden frame, and every
// building, drawn with one InstancedMesh per shape (lib/games/city/parts.ts) and updated in place
// each frame, so nothing is rebuilt while the learner types. A building rises out of the ground
// when it first appears, moves as slowly as its CSS transition says, and falls when it stands off
// the plot. The camera rests where the picture's is (lib/games/city/view.ts); a drag turns it, and
// a success sends it once round the city. Decoration: the page says in words what the city holds.

const CAPACITY = 900;
const FALL_SECONDS = 2.5;
const GRAVITY = 9;

function grounded(geometry: BufferGeometry): BufferGeometry {
  return geometry.translate(0, 0.5, 0);
}

function useGeometries(): Record<Shape, BufferGeometry> {
  const geometries = useMemo(
    () => ({
      box: grounded(new BoxGeometry(1, 1, 1)),
      cylinder: grounded(new CylinderGeometry(0.5, 0.5, 1, 24)),
      dome: new SphereGeometry(0.5, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      ball: grounded(new IcosahedronGeometry(0.5, 1)),
      glowBox: grounded(new BoxGeometry(1, 1, 1)),
      glowCylinder: grounded(new CylinderGeometry(0.5, 0.5, 1, 24)),
      bulb: new SphereGeometry(0.5, 12, 8),
    }),
    [],
  );

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose();
    },
    [geometries],
  );

  return geometries;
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
  const clay = useToon();
  const facets = useToon({ flatShading: true });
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
          args={[
            geometries[shape],
            isGlowing(shape) ? undefined : shape === "ball" ? facets : clay,
            CAPACITY,
          ]}
          frustumCulled={false}
          castShadow={!isGlowing(shape)}
          receiveShadow={!isGlowing(shape)}
          onClick={(event) => {
            const index = targets.indexOf(ownerOf(event, shape) ?? "");
            // A drag that turned the city ends with a click on whatever was under it.
            if (index === -1 || event.delta > 6) return;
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
          {isGlowing(shape) && <meshBasicMaterial toneMapped={false} />}
        </instancedMesh>
      ))}
    </>
  );
}

const BLOSSOM = ["#9db565", "#e6a087", "#86a356"] as const;
const PINES = ["#6f9275", "#7d9a4e", "#5f8a78"] as const;

// The Web island round the plot: a grove, and the mosque the hero shows.
function Grounds() {
  const leaf = useToon({ vertexColors: true });
  const round = useModel(roundTree);
  const fir = useModel(firTree);
  const facet = useToon({ flatShading: true });
  const ball = useMemo(() => grounded(new IcosahedronGeometry(0.5, 1)), []);
  const [rounds, firs] = useMemo(() => {
    // None in front, where a crown would hide a building from the camera.
    const trees = ringPlanting(34, mulberry32(8), {
      near: ISLAND_RADIUS * 0.84,
      far: ISLAND_RADIUS * 0.95,
      gap: 2.2,
    }).filter(({ x, z }) => z + x * 0.45 < 5 && Math.hypot(x - 1, z + 13) > 3.4);
    const toItem = (tones: readonly string[], tall: number) => (tree: (typeof trees)[number]) => ({
      at: [tree.x, 0, tree.z] as const,
      scale: [tree.scale * 1.8, tree.scale * 1.8 * tall, tree.scale * 1.8] as const,
      turn: [0, tree.turn, 0] as const,
      colour: tones[Math.floor(tree.tone * tones.length)],
    });

    return [
      trees.filter((_, index) => index % 3 !== 0).map(toItem(BLOSSOM, 1)),
      trees.filter((_, index) => index % 3 === 0).map(toItem(PINES, 1.4)),
    ];
  }, []);
  // Low things in front: bushes and stones, which hide nothing.
  const bushes = useMemo(() => {
    const random = mulberry32(31);

    return Array.from({ length: 16 }, (_, index): Item => {
      const isStone = index % 4 === 3;
      const size = (isStone ? 0.45 : 0.8) + random() * 0.5;

      return {
        at: [
          -13 + index * 1.7 + random(),
          -0.1,
          10.4 + random() * 2.6 - Math.abs(index - 8) * 0.22,
        ],
        scale: [size * 1.2, size * (isStone ? 0.6 : 0.85), size],
        turn: [0, random() * 6, 0],
        colour: isStone ? "#d9c7a8" : (BLOSSOM[index % 3] ?? BLOSSOM[0]),
      };
    });
  }, []);

  return (
    <>
      <Instances geometry={ball} material={facet} items={bushes} ease={5} castShadow />
      <GroundIsland id="web" radius={ISLAND_RADIUS} height={4} />
      <Landmark id="web" at={[1, 0.4, -12.6]} scale={2.5} turn={0.36} />
      <Instances geometry={round} material={leaf} items={rounds} ease={5} castShadow />
      <Instances geometry={fir} material={leaf} items={firs} ease={5} castShadow />
    </>
  );
}

// The lines of the plan on the plot, every GRID units: 40 CSS pixels of the learner's page.
const GRID = 2;

function PlanLines({ model }: { model: CityModel }) {
  const line = useToon({ color: LINE });
  const slab = useMemo(() => grounded(new BoxGeometry(1, 1, 1)), []);
  const lines = useMemo(() => {
    const { width, depth } = model;
    const along = (long: number) =>
      Array.from(
        { length: Math.ceil(long / GRID) - 1 },
        (_, index) => (index + 1) * GRID - long / 2,
      );

    return [
      ...along(width).map((x): Item => ({ at: [x, 0.04, 0], scale: [0.05, 0.02, depth] })),
      ...along(depth).map((z): Item => ({ at: [0, 0.04, z], scale: [width, 0.02, 0.05] })),
    ];
  }, [model]);

  return <Instances geometry={slab} material={line} items={lines} capacity={24} receiveShadow />;
}

// The plot in its wooden frame, as wide as the learner's page is now.
function Plot({ model, still }: { model: CityModel; still: boolean }) {
  const ground = useRef<Mesh>(null);
  const frame = useRef<Mesh>(null);
  const size = useRef({ width: model.width, depth: model.depth });
  const invalidate = useThree((state) => state.invalidate);
  const sand = useToon({ color: PLOT });
  const wood = useToon({ color: FRAME });
  const slab = useMemo(() => grounded(new BoxGeometry(1, 1, 1)), []);

  useEffect(
    () => () => {
      slab.dispose();
    },
    [slab],
  );

  useFrame((_, delta) => {
    const k = still ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 4);
    const now = size.current;
    now.width += (model.width - now.width) * k;
    now.depth += (model.depth - now.depth) * k;
    if (Math.abs(model.width - now.width) > 1e-3) invalidate();
    ground.current?.scale.set(now.width, 0.5, now.depth);
    frame.current?.scale.set(now.width + 0.5, 0.48, now.depth + 0.5);
  });

  return (
    <>
      <mesh ref={ground} geometry={slab} material={sand} position-y={-0.45} receiveShadow />
      <mesh ref={frame} geometry={slab} material={wood} position-y={-0.46} receiveShadow />
    </>
  );
}

// The Chaos Troll on the island's far edge: it jumps whenever it strikes.
function Troll({ level, model, still }: { level: number; model: CityModel; still: boolean }) {
  const group = useRef<Group>(null);
  const jump = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  const skin = useToon({ color: "#7f8f5a", flatShading: true });
  const belly = useToon({ color: "#b9bd84", flatShading: true });
  const bone = useToon({ color: "#f0e2c4", flatShading: true });
  const club = useToon({ color: "#8a6240", flatShading: true });
  const dark = useToon({ color: "#3d342c" });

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
    node.position.set(-model.width / 2 - 1, Math.sin(t * Math.PI) * 1.4, -model.depth / 2 - 0.6);
    node.rotation.y = 0.75 + Math.sin(t * Math.PI * 2) * 0.35;
    if (jump.current > 0) invalidate();
  });

  return (
    <group ref={group} scale={1.7}>
      <mesh position={[0, 0.75, 0]} scale={[0.8, 0.8, 0.68]} material={skin} castShadow>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, 0.62, 0.3]} scale={[0.52, 0.5, 0.45]} material={belly}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, 1.7, 0.12]} scale={[0.56, 0.48, 0.5]} material={skin} castShadow>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, 1.58, 0.62]} material={belly}>
        <icosahedronGeometry args={[0.16, 1]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.3, 0.12, 0.12]} scale={[0.3, 0.16, 0.42]} material={skin}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <mesh
            position={[side * 0.84, 0.86, 0.18]}
            rotation-z={side * 0.5}
            scale={[0.2, 0.52, 0.22]}
            material={skin}
            castShadow
          >
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <mesh position={[side * 0.34, 2.14, 0.06]} rotation-z={side * -0.5} material={bone}>
            <coneGeometry args={[0.13, 0.46, 7]} />
          </mesh>
          <mesh position={[side * 0.22, 1.8, 0.54]} material={bone}>
            <sphereGeometry args={[0.13, 12, 8]} />
          </mesh>
          <mesh position={[side * 0.2, 1.8, 0.65]} material={dark}>
            <sphereGeometry args={[0.06, 10, 6]} />
          </mesh>
          <mesh position={[side * 0.14, 1.42, 0.52]} material={bone}>
            <coneGeometry args={[0.05, 0.18, 6]} />
          </mesh>
        </group>
      ))}
      <mesh position={[1.12, 1.15, 0.5]} rotation={[0.5, 0, -0.5]} material={club} castShadow>
        <cylinderGeometry args={[0.24, 0.1, 1.5, 7]} />
      </mesh>
    </group>
  );
}

export type CoderCitySceneProps = {
  model: CityModel;
  frameloop: "always" | "demand";
  // The sun's shadows: the learner's effects switch.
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
  // The names over the buildings: the page's elements, and where each belongs.
  labels?: { layer: RefObject<HTMLElement | null>; points: readonly LabelPoint[] };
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
  labels,
  onReady,
  onFail,
}: CoderCitySceneProps) {
  return (
    <GameStage
      frameloop={frameloop}
      framing={cityFraming}
      circle={orbit}
      hasEffects={hasEffects}
      reach={ISLAND_RADIUS}
      onReady={onReady}
      onFail={onFail}
    >
      <Grounds />
      <Plot model={model} still={still} />
      <PlanLines model={model} />
      <Buildings model={model} still={still} targets={targets} onTarget={onTarget} />
      {troll !== undefined && <Troll level={troll} model={model} still={still} />}
      {labels && <LabelTracker layer={labels.layer} points={labels.points} />}
    </GameStage>
  );
}

"use client";

// The parts a level is built from: blocks that stand, platforms that move, crates that fall, and
// the arrow of the tutorial. Every collider is a box; nothing that moves is a triangle mesh.
import { useFrame } from "@react-three/fiber";
import {
  CuboidCollider,
  InstancedRigidBodies,
  type InstancedRigidBodyProps,
  type RapierRigidBody,
  RigidBody,
  useBeforePhysicsStep,
} from "@react-three/rapier";
import { useEffect, useMemo, useRef } from "react";
import { BufferAttribute, type BufferGeometry, Color, type Group } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { useEngine } from "@/components/three/play/engine";
import { islandColors } from "@/lib/design-tokens";
import { CRATE_SIZE, type Mover, moverAt, type Solid, type Tone } from "@/lib/play/lab";
import type { Vec3 } from "@/lib/play/module";
import { DAMPING, groupsOf, PHYSICS, SURFACES } from "@/lib/play/physics";
import { SIGNALS } from "@/lib/play/settings";
import { mulberry32 } from "@/lib/random";

const TONES: Record<Tone, { top: string; side: string }> = {
  sand: { top: "#e6d3b4", side: "#bd9568" },
  wood: { top: "#c99762", side: "#8c5f3a" },
  web: islandColors.web,
  ai: islandColors.ai,
  backend: islandColors.backend,
  "game-dev": islandColors["game-dev"],
};

const CORNER = 0.09;

// A slab of clay: its body, and the thin glaze of colour on its top.
function useSlab([width, height, depth]: Vec3, tone: Tone): BufferGeometry {
  const geometry = useMemo(() => {
    const crust = Math.min(0.16, height * 0.45);
    const radius = Math.min(CORNER, crust * 0.48, height * 0.2);
    const top = new RoundedBoxGeometry(width, crust, depth, 2, radius);
    top.translate(0, (height - crust) / 2, 0);
    const inset = 0.05;
    const body = new RoundedBoxGeometry(
      width - inset,
      height - crust / 2,
      depth - inset,
      2,
      Math.min(CORNER, height * 0.2),
    );
    body.translate(0, -crust / 4, 0);
    paint(top, TONES[tone].top);
    paint(body, TONES[tone].side);
    const merged = mergeGeometries([top, body]);
    top.dispose();
    body.dispose();

    return merged;
  }, [width, height, depth, tone]);

  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );

  return geometry;
}

function paint(geometry: BufferGeometry, colour: string) {
  const { r, g, b } = new Color(colour);
  const { count } = geometry.getAttribute("position");
  const colours = new Float32Array(count * 3);
  for (let at = 0; at < count; at += 1) colours.set([r, g, b], at * 3);
  geometry.setAttribute("color", new BufferAttribute(colours, 3));
}

function Slab({ size, tone }: { size: Vec3; tone: Tone }) {
  const geometry = useSlab(size, tone);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.88} />
    </mesh>
  );
}

const half = (size: Vec3): [number, number, number] => [size[0] / 2, size[1] / 2, size[2] / 2];

// Blocks that never move: one fixed body each, a box for its collider.
export function Solids({ solids }: { solids: readonly Solid[] }) {
  return solids.map(({ at, size, tilt = 0, surface, tone }) => (
    <RigidBody
      key={at.join()}
      type="fixed"
      colliders={false}
      position={[...at]}
      rotation={[tilt, 0, 0]}
    >
      <CuboidCollider
        args={half(size)}
        friction={SURFACES[surface].friction}
        restitution={SURFACES[surface].restitution}
        collisionGroups={groupsOf("world")}
      />
      <Slab size={size} tone={tone} />
    </RigidBody>
  ));
}

export function MovingPlatform({ mover }: { mover: Mover }) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const time = useRef(0);

  useBeforePhysicsStep(() => {
    time.current += PHYSICS.step;
    const [x, y, z] = moverAt(mover, time.current);
    bodyRef.current?.setNextKinematicTranslation({ x, y, z });
  });

  return (
    <RigidBody ref={bodyRef} type="kinematicPosition" colliders={false} position={[...mover.from]}>
      <CuboidCollider args={half(mover.size)} friction={1} collisionGroups={groupsOf("world")} />
      <Slab size={mover.size} tone={mover.tone} />
    </RigidBody>
  );
}

// A wooden crate: planks inside a frame of beams. Its colour is the instances' own.
function crateGeometry(): BufferGeometry {
  const beam = 0.14;
  const side = CRATE_SIZE;
  const core = new RoundedBoxGeometry(side - 0.07, side - 0.07, side - 0.07, 1, 0.03);
  paint(core, "#c8bba9");
  const edge = (side - beam) / 2;
  const beams = [-edge, edge].flatMap((a) =>
    [-edge, edge].flatMap((b) => {
      const along = [
        new RoundedBoxGeometry(side, beam, beam, 1, 0.025).translate(0, a, b),
        new RoundedBoxGeometry(beam, side, beam, 1, 0.025).translate(a, 0, b),
        new RoundedBoxGeometry(beam, beam, side, 1, 0.025).translate(a, b, 0),
      ];
      for (const geometry of along) paint(geometry, "#ffffff");

      return along;
    }),
  );
  const merged = mergeGeometries([core, ...beams]);
  for (const geometry of [core, ...beams]) geometry.dispose();

  return merged;
}

type Shower = { over: Vec3; spread: number; every: number; count: number };

type CratesProps = { places: readonly Vec3[]; shower?: Shower };

// Where a crate of the shower waits for its turn: switched off, out of sight.
const AWAY = -400;

// Crates in one instanced draw call, each a body of its own with continuous collision detection.
// Those of `places` stand from the start; those of `shower` fall one by one. One that leaves the
// world comes back where it began.
export function Crates({ places, shower }: CratesProps) {
  const { settings } = useEngine();
  const bodies = useRef<(RapierRigidBody | null)[] | null>(null);
  const fall = useRef({ time: 0, next: 0, hasParked: false });
  const random = useMemo(() => mulberry32(7), []);
  const total = Math.min(PHYSICS.maxBodies, places.length + (shower?.count ?? 0));
  const geometry = useMemo(() => crateGeometry(), []);
  useEffect(
    () => () => {
      geometry.dispose();
    },
    [geometry],
  );
  const instances = useMemo<InstancedRigidBodyProps[]>(
    () =>
      Array.from({ length: total }, (_, index) => ({
        key: index,
        position: [...(places[index] ?? [index * 2, AWAY, 0])] as [number, number, number],
      })),
    [places, total],
  );

  useBeforePhysicsStep(() => {
    const all = bodies.current;
    if (!all) return;
    const { current } = fall;
    if (!current.hasParked) {
      current.hasParked = true;
      for (const body of all.slice(places.length)) body?.setEnabled(false);
    }
    const drop = (body: RapierRigidBody, at: Vec3) => {
      body.setEnabled(true);
      body.setTranslation({ x: at[0], y: at[1], z: at[2] }, true);
      body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: random() - 0.5, y: random() - 0.5, z: random() - 0.5 }, true);
    };
    const above = ({ over, spread }: Shower): Vec3 => [
      over[0] + (random() * 2 - 1) * spread,
      over[1],
      over[2] + (random() * 2 - 1) * spread,
    ];

    current.time += PHYSICS.step;
    if (shower && current.time >= shower.every && places.length + current.next < total) {
      current.time = 0;
      const body = all[places.length + current.next];
      current.next += 1;
      if (body) drop(body, above(shower));
    }
    all.forEach((body, index) => {
      if (!body?.isEnabled() || body.translation().y > PHYSICS.floorOfWorld) return;
      const place = places.at(index);
      if (place) drop(body, [place[0], place[1] + 2, place[2]]);
      else if (shower) drop(body, above(shower));
    });
  });

  return (
    <InstancedRigidBodies
      ref={bodies}
      instances={instances}
      colliders="cuboid"
      ccd
      canSleep
      linearDamping={DAMPING.linear}
      angularDamping={DAMPING.angular}
      friction={SURFACES.wood.friction}
      restitution={settings.tuning.bounce}
      collisionGroups={groupsOf("crate")}
    >
      <instancedMesh
        args={[geometry, undefined, total]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          vertexColors
          color={SIGNALS[settings.colours].movable}
          roughness={0.78}
        />
      </instancedMesh>
    </InstancedRigidBodies>
  );
}

// The tutorial's arrow: it points down at a place and bobs, unless less motion is asked for.
export function HintArrow({ at }: { at: Vec3 }) {
  const { settings, isStill } = useEngine();
  const ref = useRef<Group>(null);
  const colour = SIGNALS[settings.colours].goal;

  useFrame(({ clock: { elapsedTime } }) => {
    if (!ref.current) return;
    ref.current.position.y = at[1] + 1.2 + (isStill ? 0 : Math.sin(elapsedTime * 2.6) * 0.16);
    ref.current.rotation.y = isStill ? 0 : elapsedTime * 0.8;
  });

  return (
    <group ref={ref} position={[at[0], at[1] + 1.2, at[2]]}>
      <mesh position-y={0.42} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.5, 14]} />
        <meshStandardMaterial color={colour} roughness={0.7} />
      </mesh>
      <mesh rotation-x={Math.PI} castShadow>
        <coneGeometry args={[0.28, 0.42, 4]} />
        <meshStandardMaterial color={colour} roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

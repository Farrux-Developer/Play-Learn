"use client";

import { Detailed } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  type BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  type InstancedMesh,
  Matrix4,
  OctahedronGeometry,
  Quaternion,
  BoxGeometry,
  Vector3,
} from "three";
import { useToon } from "@/components/three/code-islands/toon";
import type { Biome, PropKind } from "@/lib/game/biomes";
import { PLATFORM_THICKNESS, type Platform } from "@/lib/game/stages";
import { glowAt } from "@/lib/theme/atmosphere";
import { advance, assign } from "@/components/three/code-islands/mutate";

// How far away, in metres, the props drop to their simpler shapes.
const LOD_DISTANCE = 24;

// A small, even scatter from a number: the props of a platform stand in the same places on every
// visit.
const scatter = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;

  return value - Math.floor(value);
};

type Placed = { x: number; z: number; scale: number; turn: number };

// Where the props of a platform stand: along its two side edges, away from the middle that the
// robot crosses, a few to a platform.
function propsOn(platform: Platform, index: number): Placed[] {
  const count = platform.width * platform.depth >= 16 ? 3 : 1;

  return Array.from({ length: count }, (_, at) => {
    const seed = index * 7 + at * 3 + 1;
    const side = (at + index) % 2 === 0 ? -1 : 1;

    return {
      x: side * (platform.width / 2 - 0.45),
      z: (scatter(seed) - 0.5) * (platform.depth - 1),
      scale: 0.75 + scatter(seed + 1) * 0.5,
      turn: scatter(seed + 2) * Math.PI * 2,
    };
  });
}

// The two shapes of each kind of prop, a body and a crown, in a detailed and a simple version.
function shapesOf(
  kind: PropKind,
  isDetailed: boolean,
): { body: BufferGeometry; crown: BufferGeometry } {
  const sides = isDetailed ? 7 : 4;
  switch (kind) {
    case "tree":
      return {
        body: new CylinderGeometry(0.08, 0.12, 0.6, sides).translate(0, 0.3, 0),
        crown: new IcosahedronGeometry(0.42, isDetailed ? 1 : 0).translate(0, 0.85, 0),
      };
    case "crystal":
      return {
        body: new OctahedronGeometry(0.25, 0).scale(1, 2.6, 1).translate(0, 0.62, 0),
        crown: new OctahedronGeometry(0.14, 0).scale(1, 2.4, 1).translate(0.28, 0.34, 0.05),
      };
    case "monolith":
      return {
        body: new BoxGeometry(0.5, 1.5, 0.36).translate(0, 0.75, 0),
        crown: new BoxGeometry(0.36, 0.06, 0.38).translate(0, 1.05, 0),
      };
    case "cactus":
      return {
        body: new CylinderGeometry(0.14, 0.16, 1.1, sides).translate(0, 0.55, 0),
        crown: new CylinderGeometry(0.08, 0.08, 0.42, sides)
          .rotateZ(Math.PI / 2)
          .translate(0.16, 0.6, 0),
      };
  }
}

// The props of one platform, as two instanced meshes: one draw call for the bodies, one for the
// crowns, which glow where the biome glows.
function PropCluster({
  platform,
  index,
  biome,
  isDetailed,
  dayRef,
}: {
  platform: Platform;
  index: number;
  biome: Biome;
  isDetailed: boolean;
  dayRef: RefObject<number>;
}) {
  const placed = useMemo(() => propsOn(platform, index), [platform, index]);
  const shapes = useMemo(() => shapesOf(biome.props, isDetailed), [biome.props, isDetailed]);
  useEffect(
    () => () => {
      shapes.body.dispose();
      shapes.crown.dispose();
    },
    [shapes],
  );
  const bodies = useRef<InstancedMesh>(null);
  const crowns = useRef<InstancedMesh>(null);
  const isGlowing = biome.props === "crystal" || biome.props === "monolith";
  const bodyMaterial = useToon({
    color: biome.props === "tree" ? biome.cliff : biome.prop,
    emissive: biome.props === "crystal" ? biome.glow : undefined,
    glow: biome.props === "crystal" ? 0.6 : 0,
    flatShading: true,
  });
  const crownMaterial = useToon({
    color: biome.props === "monolith" ? biome.glow : biome.prop,
    emissive: isGlowing ? biome.glow : undefined,
    glow: isGlowing ? 1.2 : 0,
    flatShading: true,
  });

  useLayoutEffect(() => {
    const matrix = new Matrix4();
    const turn = new Quaternion();
    for (const [at, prop] of placed.entries()) {
      turn.setFromAxisAngle(new Vector3(0, 1, 0), prop.turn);
      matrix.compose(
        new Vector3(prop.x, 0, prop.z),
        turn,
        new Vector3(prop.scale, prop.scale, prop.scale),
      );
      bodies.current?.setMatrixAt(at, matrix);
      crowns.current?.setMatrixAt(at, matrix);
    }
    if (bodies.current) bodies.current.instanceMatrix.needsUpdate = true;
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true;
  }, [placed]);

  // The servers' lights blink, each at its own moment.
  useFrame(({ clock }) => {
    if (biome.props !== "monolith") return;
    const blink = 0.6 + 0.4 * Math.sin(clock.elapsedTime * 3 + index);
    assign(crownMaterial, { emissiveIntensity: 1.2 * blink * glowAt(dayRef.current) });
  });

  return (
    <group>
      <instancedMesh ref={bodies} args={[shapes.body, bodyMaterial, placed.length]} />
      <instancedMesh ref={crowns} args={[shapes.crown, crownMaterial, placed.length]} />
    </group>
  );
}

// A floating island: a grass slab on a band of earth, with a rock hanging under it.
export function IslandPlatform({
  platform,
  index,
  biome,
  isMover,
  dayRef,
}: {
  platform: Platform;
  index: number;
  biome: Biome;
  isMover: boolean;
  dayRef: RefObject<number>;
}) {
  const grass = useToon({ color: isMover ? biome.glow : biome.grass, rim: 0.25 });
  const cliff = useToon({ color: biome.cliff, flatShading: true, rim: 0.2 });
  const rock = useToon({ color: biome.rock, flatShading: true, rim: 0.3 });
  const size = Math.min(platform.width, platform.depth);
  const rockShape = useMemo(
    () => new ConeGeometry(size * 0.55, size * 0.9, 6).rotateX(Math.PI),
    [size],
  );
  useEffect(
    () => () => {
      rockShape.dispose();
    },
    [rockShape],
  );

  return (
    <group>
      <mesh position={[0, PLATFORM_THICKNESS / 2 - 0.08, 0]}>
        <boxGeometry args={[platform.width, 0.16, platform.depth]} />
        <primitive object={grass} attach="material" />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry
          args={[platform.width * 0.96, PLATFORM_THICKNESS - 0.16, platform.depth * 0.96]}
        />
        <primitive object={cliff} attach="material" />
      </mesh>
      <mesh
        geometry={rockShape}
        position={[0, -PLATFORM_THICKNESS / 2 - size * 0.45, 0]}
        scale={[platform.width / size, 1, platform.depth / size]}
      >
        <primitive object={rock} attach="material" />
      </mesh>
      {!isMover && (
        <group position={[0, PLATFORM_THICKNESS / 2, 0]}>
          <Detailed distances={[0, LOD_DISTANCE]}>
            <PropCluster
              platform={platform}
              index={index}
              biome={biome}
              isDetailed
              dayRef={dayRef}
            />
            <PropCluster
              platform={platform}
              index={index}
              biome={biome}
              isDetailed={false}
              dayRef={dayRef}
            />
          </Detailed>
        </group>
      )}
    </group>
  );
}

const waterVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Rings of light that spread from the middle, over a deep colour that fades at the rim.
const waterFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uShine;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    float rings = smoothstep(0.82, 1.0, sin(r * 18.0 - uTime * 2.2) * 0.5 + 0.5);
    vec3 color = mix(uDeep, uShine, rings * (1.0 - r) * 0.8 + 0.12);
    gl_FragColor = vec4(color, smoothstep(1.0, 0.92, r) * 0.9);
  }
`;

// A pond on the first platform: one quad, one cheap shader. With the effects off it stands still.
export function Pond({
  platform,
  dayRef,
  isMoving,
}: {
  platform: Platform;
  dayRef: RefObject<number>;
  isMoving: boolean;
}) {
  const radius = Math.min(platform.width, platform.depth) * 0.14;
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new Color("#1d4ed8") },
      uShine: { value: new Color("#bae6fd") },
    }),
    [],
  );
  const night = useMemo(() => new Color("#1e3a8a"), []);
  const day = useMemo(() => new Color("#38bdf8"), []);

  useFrame((_, delta) => {
    if (isMoving) advance(uniforms.uTime, delta);
    uniforms.uDeep.value.lerpColors(night, day, dayRef.current);
  });

  return (
    <mesh
      position={[
        platform.x - platform.width / 2 + radius + 0.35,
        platform.top + 0.012,
        platform.z + platform.depth / 2 - radius - 0.35,
      ]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <circleGeometry args={[radius, 24]} />
      <shaderMaterial
        vertexShader={waterVertex}
        fragmentShader={waterFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

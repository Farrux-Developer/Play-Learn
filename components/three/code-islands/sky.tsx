"use client";

import { useFrame } from "@react-three/fiber";
import { type RefObject, useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  IcosahedronGeometry,
  type InstancedMesh,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { useLook } from "@/components/three/atmosphere";
import { useToon } from "@/components/three/code-islands/toon";
import { advance } from "@/components/three/code-islands/mutate";

const seaVertex = /* glsl */ `
  varying vec2 vUv;
  varying float vDistance;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vDistance = length(view.xyz);
    gl_Position = projectionMatrix * view;
  }
`;

// A sea of clouds far below: two layers of value noise drifting past each other, light on the
// crests, fading into the horizon's colour with distance.
const seaFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uHorizon;
  varying vec2 vUv;
  varying float vDistance;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  void main() {
    vec2 p = vUv * 40.0;
    float n = noise(p + vec2(uTime * 0.05, 0.0)) * 0.6 + noise(p * 2.3 - vec2(0.0, uTime * 0.08)) * 0.4;
    vec3 color = mix(uLow, uHigh, smoothstep(0.35, 0.8, n));
    float haze = smoothstep(25.0, 110.0, vDistance);
    gl_FragColor = vec4(mix(color, uHorizon, haze), 1.0);
  }
`;

// The sea's colours: a deep and a light one, by night and by day.
const SEA = {
  night: { low: "#1e1b4b", high: "#4338ca" },
  day: { low: "#fbcfe8", high: "#fff7ed" },
};

export function CloudSea({
  dayRef,
  height,
  isMoving,
}: {
  dayRef: RefObject<number>;
  height: number;
  isMoving: boolean;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLow: { value: new Color(SEA.night.low) },
      uHigh: { value: new Color(SEA.night.high) },
      uHorizon: { value: new Color() },
    }),
    [],
  );
  const colours = useMemo(
    () => ({
      low: [new Color(SEA.night.low), new Color(SEA.day.low)] as const,
      high: [new Color(SEA.night.high), new Color(SEA.day.high)] as const,
    }),
    [],
  );

  useLook(dayRef, (look, day) => {
    uniforms.uLow.value.lerpColors(colours.low[0], colours.low[1], day);
    uniforms.uHigh.value.lerpColors(colours.high[0], colours.high[1], day);
    uniforms.uHorizon.value.set(look.sky.horizon);
  });
  useFrame((_, delta) => {
    if (isMoving) advance(uniforms.uTime, delta);
  });

  return (
    <mesh position={[0, height, -20]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[260, 260]} />
      <shaderMaterial
        vertexShader={seaVertex}
        fragmentShader={seaFragment}
        uniforms={uniforms}
        fog={false}
      />
    </mesh>
  );
}

const PUFFS = 14;

// Puffy low-poly clouds that drift between the islands: one instanced mesh.
export function CloudPuffs({
  centre,
  isMoving,
}: {
  centre: { x: number; z: number };
  isMoving: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const shape = useMemo(() => new IcosahedronGeometry(1, 1), []);
  const material = useToon({ color: "#e0e7ff", rim: 0.5, flatShading: true });
  const puffs = useMemo(
    () =>
      Array.from({ length: PUFFS }, (_, index) => {
        const angle = (index / PUFFS) * Math.PI * 2;
        const distance = 14 + (index % 4) * 5;

        return {
          x: centre.x + Math.cos(angle) * distance,
          y: -3 - (index % 3) * 2.2,
          z: centre.z + Math.sin(angle) * distance,
          size: 1.2 + (index % 5) * 0.35,
          speed: 0.25 + (index % 3) * 0.1,
        };
      }),
    [centre.x, centre.z],
  );
  const scratch = useMemo(
    () => ({
      matrix: new Matrix4(),
      still: new Quaternion(),
      at: new Vector3(),
      size: new Vector3(),
    }),
    [],
  );
  const drift = useRef(0);

  const place = () => {
    const { matrix, still, at, size } = scratch;
    for (const [index, puff] of puffs.entries()) {
      const span = 70;
      const x = ((puff.x + drift.current * puff.speed - centre.x + span * 1.5) % span) - span / 2;
      at.set(centre.x + x, puff.y, puff.z);
      size.set(puff.size * 1.6, puff.size * 0.7, puff.size);
      matrix.compose(at, still, size);
      mesh.current?.setMatrixAt(index, matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(place);
  useFrame((_, delta) => {
    if (!isMoving) return;
    drift.current += Math.min(delta, 0.1);
    place();
  });

  return <instancedMesh ref={mesh} args={[shape, material, PUFFS]} />;
}

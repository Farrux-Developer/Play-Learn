"use client";

import { useFrame } from "@react-three/fiber";
import { type ReactNode, type RefObject, useMemo, useRef } from "react";
import { Euler, type Group, type Mesh, Quaternion, Vector3 } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { useToon } from "@/components/three/code-islands/toon";
import type { IslandSlug } from "@/lib/game/islands";
import { islandColors } from "@/lib/design-tokens";

// The islands of the lobby's carousel, in the units of their still pictures
// (components/game/island-picture.tsx): an island is 128 wide, its top at the origin. Each has a
// full version, whose pieces move and glow, for the island in the centre, and a low one, a still
// sign of a few faces, for the islands at the sides.

// The pieces on an island, a little larger than their picture's flat sign, which they replace.
const PIECE_SCALE = 1.2;

type PreviewProps = {
  // Shared by every material of the island, so that one number darkens all of it.
  dim: { value: number };
  // Read each frame: whether the island is the one in the centre, so its pieces may move.
  liveRef: RefObject<boolean>;
};

type Tone = (typeof islandColors)[IslandSlug];

// Seconds since the scene started, for pieces that move in a loop.
function useLoop(liveRef: RefObject<boolean>, step: (time: number) => void) {
  const time = useRef(0);
  useFrame((_, delta) => {
    if (!liveRef.current) return;
    time.current += Math.min(delta, 0.1);
    step(time.current);
  });
}

// The island itself: a six-sided top, a band of its side under it, and the rock it floats on.
function Base({ tone, dim }: { tone: Tone; dim: { value: number } }) {
  const top = useToon({ color: tone.top, flatShading: true, dim });
  const side = useToon({ color: tone.side, flatShading: true, rim: 0.15, dim });
  const rock = useToon({ color: tone.rock, flatShading: true, rim: 0, dim });

  return (
    <group rotation-y={Math.PI / 2}>
      <mesh position-y={-4} material={top}>
        <cylinderGeometry args={[64, 64, 8, 6]} />
      </mesh>
      <mesh position-y={-13} material={side}>
        <cylinderGeometry args={[63, 56, 10, 6]} />
      </mesh>
      <mesh position-y={-42} rotation-x={Math.PI} material={rock}>
        <coneGeometry args={[50, 48, 6]} />
      </mesh>
    </group>
  );
}

// Web: browser windows that float over the island, and the angle brackets of a tag.
function WebFull({ tone, dim, liveRef }: PreviewProps & { tone: Tone }) {
  const frame = useToon({ color: tone.side, emissive: tone.top, glow: 0.6, dim });
  const page = useToon({ color: "#e0f2fe", emissive: "#e0f2fe", glow: 0.35, dim });
  const tag = useToon({ color: tone.top, emissive: tone.top, glow: 2.2, dim });
  const windows = useRef<Group>(null);
  const tags = useRef<Group>(null);

  useLoop(liveRef, (time) => {
    windows.current?.children.forEach((child, index) => {
      child.position.setY(34 + index * 10 + Math.sin(time * 1.4 + index * 2) * 4);
    });
    tags.current?.rotation.set(0, Math.sin(time * 0.8) * 0.4, 0);
  });

  return (
    <>
      <group ref={windows}>
        {[
          { x: -22, z: 8, turn: 0.35 },
          { x: 20, z: -10, turn: -0.3 },
        ].map((spot) => (
          <group key={spot.x} position={[spot.x, 34, spot.z]} rotation-y={spot.turn}>
            <mesh material={frame}>
              <boxGeometry args={[40, 28, 2]} />
            </mesh>
            <mesh position={[0, -3, 1.2]} material={page}>
              <boxGeometry args={[34, 18, 0.6]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={tags} position={[0, 72, 0]}>
        {[-1, 1].map((side) => (
          <group key={side} position-x={side * 12} scale-x={side}>
            <mesh position={[-2, 3, 0]} rotation-z={-0.7} material={tag}>
              <boxGeometry args={[3, 11, 3]} />
            </mesh>
            <mesh position={[-2, -3, 0]} rotation-z={0.7} material={tag}>
              <boxGeometry args={[3, 11, 3]} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

function WebLow({ tone, dim }: { tone: Tone; dim: { value: number } }) {
  const frame = useToon({ color: tone.side, dim });

  return (
    <mesh position-y={36} material={frame}>
      <boxGeometry args={[42, 28, 2]} />
    </mesh>
  );
}

// The nodes of a small network, in two layers, and the links between them.
const NODES = [
  [-30, 26, 10],
  [0, 30, -16],
  [28, 24, 12],
  [-14, 62, -4],
  [16, 66, 6],
] as const;
const LINKS = [
  [0, 3],
  [1, 3],
  [1, 4],
  [2, 4],
  [0, 4],
  [2, 3],
] as const;

const UP = new Vector3(0, 1, 0);

function linkOf(from: readonly number[], to: readonly number[]) {
  const start = new Vector3(...from);
  const end = new Vector3(...to);
  const along = end.clone().sub(start);

  return {
    position: start.add(end).multiplyScalar(0.5).toArray(),
    length: along.length(),
    // Turns the cylinder, which stands along y, to run from one node to the other.
    rotation: new Euler().setFromQuaternion(
      new Quaternion().setFromUnitVectors(UP, along.normalize()),
    ),
  };
}

// AI: a network whose nodes glow in turn, as if a signal ran through it.
function AiFull({ tone, dim, liveRef }: PreviewProps & { tone: Tone }) {
  const link = useToon({ color: tone.side, emissive: tone.top, glow: 0.8, dim });
  const nodeMaterials = [
    useToon({ color: tone.top, emissive: tone.top, glow: 1.5, dim }),
    useToon({ color: tone.top, emissive: tone.top, glow: 1.5, dim }),
    useToon({ color: tone.top, emissive: tone.top, glow: 1.5, dim }),
    useToon({ color: tone.top, emissive: tone.top, glow: 1.5, dim }),
    useToon({ color: tone.top, emissive: tone.top, glow: 1.5, dim }),
  ];
  const links = useMemo(() => LINKS.map(([a, b]) => linkOf(NODES[a], NODES[b])), []);
  const network = useRef<Group>(null);

  useLoop(liveRef, (time) => {
    nodeMaterials.forEach((material, index) => {
      const pulse = Math.max(0, Math.sin(time * 2.2 - index * 1.1));
      assign(material, { emissiveIntensity: 0.6 + pulse * 2.4 });
    });
    network.current?.rotation.set(0, time * 0.3, 0);
  });

  return (
    <group ref={network}>
      {links.map((spot, index) => (
        <mesh key={index} position={spot.position} rotation={spot.rotation} material={link}>
          <cylinderGeometry args={[1.2, 1.2, spot.length, 5]} />
        </mesh>
      ))}
      {NODES.map((node, index) => (
        <mesh key={index} position={node} material={nodeMaterials[index]}>
          <icosahedronGeometry args={[7, 0]} />
        </mesh>
      ))}
    </group>
  );
}

function AiLow({ tone, dim }: { tone: Tone; dim: { value: number } }) {
  const node = useToon({ color: tone.top, dim });

  return (
    <>
      {NODES.slice(0, 3).map((spot, index) => (
        <mesh key={index} position={spot} material={node}>
          <icosahedronGeometry args={[7, 0]} />
        </mesh>
      ))}
    </>
  );
}

// Backend: a rack of servers whose lights blink, each at its own pace.
const SERVERS = [-26, 0, 26] as const;
const LEDS = [0, 1, 2] as const;

function BackendFull({ tone, dim, liveRef }: PreviewProps & { tone: Tone }) {
  const body = useToon({ color: "#1e293b", rim: 0.5, dim });
  const panel = useToon({ color: tone.side, dim });
  const leds = [
    useToon({ color: tone.top, emissive: tone.top, glow: 2, dim }),
    useToon({ color: "#a7f3d0", emissive: "#a7f3d0", glow: 2, dim }),
    useToon({ color: "#fde68a", emissive: "#fde68a", glow: 2, dim }),
  ];

  useLoop(liveRef, (time) => {
    leds.forEach((material, index) => {
      // A blink: on most of the time, off for a moment, each light out of step with the others.
      const isOn = (time * (1.3 + index * 0.7) + index * 0.37) % 1 > 0.25;
      assign(material, { emissiveIntensity: isOn ? 2.4 : 0.15 });
    });
  });

  return (
    <>
      {SERVERS.map((x, column) => (
        <group key={x} position={[x, 0, column === 1 ? -8 : 6]}>
          {[16, 36, 56].slice(0, column === 1 ? 3 : 2).map((y) => (
            <group key={y} position-y={y}>
              <mesh material={body}>
                <boxGeometry args={[22, 18, 22]} />
              </mesh>
              <mesh position={[0, 0, 11.2]} material={panel}>
                <boxGeometry args={[18, 12, 0.6]} />
              </mesh>
              {LEDS.map((led) => (
                <mesh
                  key={led}
                  position={[-5 + led * 5, 3, 11.8]}
                  material={leds[(led + column + y) % leds.length]}
                >
                  <boxGeometry args={[2.6, 2.6, 1]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </>
  );
}

function BackendLow({ tone, dim }: { tone: Tone; dim: { value: number } }) {
  const body = useToon({ color: tone.side, dim });

  return (
    <mesh position-y={28} material={body}>
      <boxGeometry args={[30, 40, 24]} />
    </mesh>
  );
}

// Game Dev: a gamepad, and crystals that turn as they float round it.
const CRYSTALS = [
  { x: -36, y: 46, z: 0, size: 9 },
  { x: 34, y: 56, z: -6, size: 11 },
  { x: 4, y: 76, z: -14, size: 7 },
] as const;

function GameDevFull({ tone, dim, liveRef }: PreviewProps & { tone: Tone }) {
  const pad = useToon({ color: "#334155", rim: 0.5, dim });
  const button = useToon({ color: "#fb7185", emissive: "#fb7185", glow: 1.2, dim });
  const cross = useToon({ color: tone.top, emissive: tone.top, glow: 0.8, dim });
  const crystal = useToon({
    color: tone.top,
    emissive: tone.top,
    glow: 1.8,
    flatShading: true,
    dim,
  });
  const crystals = useRef<Group>(null);
  const gamepad = useRef<Mesh>(null);

  useLoop(liveRef, (time) => {
    crystals.current?.children.forEach((child, index) => {
      child.rotation.set(0, time * (0.9 + index * 0.3), 0);
      child.position.setY(CRYSTALS[index].y + Math.sin(time * 1.6 + index) * 4);
    });
    gamepad.current?.position.setY(26 + Math.sin(time * 1.1) * 2);
  });

  return (
    <>
      <mesh ref={gamepad} position-y={26} rotation-x={-0.5} material={pad}>
        <boxGeometry args={[46, 10, 24]} />
        <mesh position={[-18, 0, 4]} material={pad}>
          <cylinderGeometry args={[11, 11, 10, 8]} />
        </mesh>
        <mesh position={[18, 0, 4]} material={pad}>
          <cylinderGeometry args={[11, 11, 10, 8]} />
        </mesh>
        <mesh position={[-14, 5.5, 0]} material={cross}>
          <boxGeometry args={[11, 2, 3.5]} />
        </mesh>
        <mesh position={[-14, 5.5, 0]} material={cross}>
          <boxGeometry args={[3.5, 2, 11]} />
        </mesh>
        <mesh position={[13, 5.5, -2]} material={button}>
          <cylinderGeometry args={[2.4, 2.4, 2, 8]} />
        </mesh>
        <mesh position={[19, 5.5, 3]} material={button}>
          <cylinderGeometry args={[2.4, 2.4, 2, 8]} />
        </mesh>
      </mesh>
      <group ref={crystals}>
        {CRYSTALS.map((spot) => (
          <mesh key={spot.x} position={[spot.x, spot.y, spot.z]} material={crystal}>
            <octahedronGeometry args={[spot.size, 0]} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function GameDevLow({ tone, dim }: { tone: Tone; dim: { value: number } }) {
  const crystal = useToon({ color: tone.top, flatShading: true, dim });

  return (
    <mesh position-y={40} material={crystal}>
      <octahedronGeometry args={[16, 0]} />
    </mesh>
  );
}

const versions: Record<
  IslandSlug,
  {
    Full: (props: PreviewProps & { tone: Tone }) => ReactNode;
    Low: (props: { tone: Tone; dim: { value: number } }) => ReactNode;
  }
> = {
  web: { Full: WebFull, Low: WebLow },
  ai: { Full: AiFull, Low: AiLow },
  backend: { Full: BackendFull, Low: BackendLow },
  "game-dev": { Full: GameDevFull, Low: GameDevLow },
};

type IslandPreviewProps = PreviewProps & {
  island: IslandSlug;
  // The two versions, of which the carousel shows one at a time.
  fullRef: RefObject<Group | null>;
  lowRef: RefObject<Group | null>;
};

export function IslandPreview({ island, dim, liveRef, fullRef, lowRef }: IslandPreviewProps) {
  const tone = islandColors[island];
  const { Full, Low } = versions[island];

  return (
    <>
      <Base tone={tone} dim={dim} />
      <group scale={PIECE_SCALE}>
        <group ref={fullRef}>
          <Full tone={tone} dim={dim} liveRef={liveRef} />
        </group>
        <group ref={lowRef} visible={false}>
          <Low tone={tone} dim={dim} />
        </group>
      </group>
    </>
  );
}

"use client";

import { Outlines, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useRef } from "react";
import type { Group, Mesh, MeshBasicMaterial, SpriteMaterial, Texture } from "three";
import { useToon } from "@/components/three/code-islands/toon";
import { palette } from "@/lib/design-tokens";
import { PLATE_SIZE, type Spot } from "@/lib/game/stages";
import { glowAt } from "@/lib/theme/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";

const OUTLINE = "#0f172a";

// A soft glow behind a shining thing, which the bloom then widens.
function Halo({
  glow,
  color,
  size,
  strength,
  dayRef,
}: {
  glow: Texture;
  color: string;
  size: number;
  strength: number;
  dayRef: RefObject<number>;
}) {
  const material = useRef<SpriteMaterial>(null);

  useFrame(() => {
    if (material.current) material.current.opacity = strength * glowAt(dayRef.current);
  });

  return (
    <sprite scale={[size, size, size]}>
      <spriteMaterial
        ref={material}
        map={glow}
        color={color}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}

// A knowledge module: a chip that floats, turns and shines until its challenge is solved.
export function KnowledgeModule({
  spot,
  glow,
  dayRef,
}: {
  spot: Spot;
  glow: Texture;
  dayRef: RefObject<number>;
}) {
  const chip = useRef<Group>(null);
  const shell = useToon({ color: "#1e293b", rim: 0.5 });
  const core = useToon({ color: palette.primary, emissive: palette.primary, glow: 1.6 });

  useFrame(({ clock }, delta) => {
    if (!chip.current) return;
    chip.current.rotation.y += Math.min(delta, 0.1) * 1.4;
    chip.current.position.y = Math.sin(clock.elapsedTime * 2 + spot.x) * 0.12;
  });

  return (
    <group position={[spot.x, spot.y, spot.z]}>
      <Halo glow={glow} color={palette.primary} size={1.8} strength={0.55} dayRef={dayRef} />
      <group ref={chip}>
        <RoundedBox args={[0.56, 0.56, 0.56]} radius={0.1}>
          <primitive object={shell} attach="material" />
          <Outlines thickness={0.03} color={OUTLINE} />
        </RoundedBox>
        {/* The chip's glowing face on every side, a little proud of the shell. */}
        <mesh>
          <boxGeometry args={[0.6, 0.3, 0.3]} />
          <primitive object={core} attach="material" />
        </mesh>
        <mesh>
          <boxGeometry args={[0.3, 0.3, 0.6]} />
          <primitive object={core} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

// The portal: a ring that turns and fills with light once it is open.
export function Portal({
  spot,
  isOpen,
  glow,
  dayRef,
}: {
  spot: Spot;
  isOpen: boolean;
  glow: Texture;
  dayRef: RefObject<number>;
}) {
  const ring = useRef<Mesh>(null);
  const veil = useRef<MeshBasicMaterial>(null);
  const frame = useToon({
    color: isOpen ? palette.success : "#475569",
    emissive: isOpen ? palette.success : undefined,
    glow: isOpen ? 1.4 : 0,
    rim: 0.4,
  });

  useFrame(({ clock }, delta) => {
    if (ring.current && isOpen) ring.current.rotation.z += Math.min(delta, 0.1);
    if (veil.current) {
      veil.current.opacity = isOpen ? 0.35 + 0.15 * Math.sin(clock.elapsedTime * 3) : 0;
    }
  });

  return (
    <group position={[spot.x, spot.y, spot.z]}>
      <mesh ref={ring}>
        <torusGeometry args={[0.95, 0.13, 8, 12]} />
        <primitive object={frame} attach="material" />
        <Outlines thickness={0.03} color={OUTLINE} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.85, 24]} />
        <meshBasicMaterial
          ref={veil}
          color={palette.success}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {isOpen && (
        <Halo glow={glow} color={palette.success} size={3.2} strength={0.6} dayRef={dayRef} />
      )}
    </group>
  );
}

// The plate the block is pushed onto: it lights up while pressed.
export function Plate({ spot, isPressed }: { spot: Spot; isPressed: boolean }) {
  const plate = useToon({
    color: isPressed ? palette.success : palette.warning,
    emissive: isPressed ? palette.success : palette.warning,
    glow: isPressed ? 1.2 : 0.35,
    rim: 0.2,
  });

  return (
    <mesh position={[spot.x, spot.y + 0.04, spot.z]}>
      <cylinderGeometry args={[PLATE_SIZE / 2, PLATE_SIZE / 2, 0.08, 20]} />
      <primitive object={plate} attach="material" />
    </mesh>
  );
}

// The block to push: a stone crate with a glowing rune.
export function PushBlock({
  size,
  rock,
  glowColor,
}: {
  size: number;
  rock: string;
  glowColor: string;
}) {
  const stone = useToon({ color: rock, flatShading: true, rim: 0.4 });
  const rune = useToon({ color: glowColor, emissive: glowColor, glow: 1.2 });

  return (
    <group>
      <RoundedBox args={[size, size, size]} radius={0.08}>
        <primitive object={stone} attach="material" />
        <Outlines thickness={0.03} color={OUTLINE} />
      </RoundedBox>
      <mesh>
        <boxGeometry args={[size * 0.4, size * 0.4, size * 1.02]} />
        <primitive object={rune} attach="material" />
      </mesh>
      <mesh>
        <boxGeometry args={[size * 1.02, size * 0.4, size * 0.4]} />
        <primitive object={rune} attach="material" />
      </mesh>
    </group>
  );
}

type BossProps = {
  spot: Spot;
  color: string;
  isAwake: boolean;
  hits: number;
  phases: number;
  // Set when the boss is beaten: the moment it bursts.
  burstAt: RefObject<number | null>;
  isMotionReduced: boolean;
};

// The bug monster: a round beetle on six legs with feelers and big eyes. Asleep it sits still with
// its eyes shut; awake it wobbles and its spots glow; each hit shrinks it and makes it flash; beaten,
// it bursts into sparks (the burst is drawn by the scene).
export function BugMonster({
  spot,
  color,
  isAwake,
  hits,
  phases,
  burstAt,
  isMotionReduced,
}: BossProps) {
  const root = useRef<Group>(null);
  const legs = useRef<(Mesh | null)[]>([]);
  const lids = useRef<Group>(null);
  const flash = useRef({ hits, until: 0 });
  const shell = useToon({ color, rim: 0.5, flatShading: true });
  const spots = useToon({ color: "#f0abfc", emissive: "#e879f9", glow: isAwake ? 1.6 : 0 });
  const dark = useToon({ color: "#1e1b4b", rim: 0.2 });
  const white = useToon({ color: "#f8fafc", rim: 0.1 });

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const group = root.current;
    if (!group) return;
    if (flash.current.hits !== hits) {
      flash.current = { hits, until: time + 0.5 };
    }
    const isFlashing = time < flash.current.until;
    shell.emissive.set(isFlashing ? "#ffffff" : "#000000");
    assign(shell, { emissiveIntensity: isFlashing ? 0.8 : 0 });

    const remaining = 1 - (hits / Math.max(phases, 1)) * 0.3;
    const burst = burstAt.current;
    const fade = burst === null ? 1 : Math.max(0, 1 - (time - burst) / 0.35);
    const size = remaining * fade;
    const still = isMotionReduced || !isAwake;
    group.scale.setScalar(size);
    group.visible = size > 0.01;
    group.rotation.z = still ? 0 : Math.sin(time * 4) * 0.08;
    group.position.y = spot.y + (still ? 0 : Math.abs(Math.sin(time * 4)) * 0.12);
    if (lids.current) lids.current.visible = !isAwake;
    legs.current.forEach((leg, index) => {
      if (leg) leg.rotation.x = still ? 0 : Math.sin(time * 10 + index) * 0.35;
    });
  });

  return (
    <group ref={root} position={[spot.x, spot.y, spot.z]}>
      {/* The shell. */}
      <mesh position={[0, 0.85, 0]} scale={[1, 0.75, 1.15]}>
        <sphereGeometry args={[0.85, 14, 10]} />
        <primitive object={shell} attach="material" />
        <Outlines thickness={0.04} color={OUTLINE} />
      </mesh>
      {[
        [-0.4, 1.35, 0.1],
        [0.45, 1.25, -0.2],
        [0, 1.4, 0.45],
        [-0.2, 1.2, -0.55],
      ].map(([x, y, z]) => (
        <mesh key={`${String(x)}${String(z)}`} position={[x, y, z]}>
          <sphereGeometry args={[0.13, 8, 6]} />
          <primitive object={spots} attach="material" />
        </mesh>
      ))}
      {/* The head, towards the robot (+z, the way the robot comes from). */}
      <group position={[0, 0.8, 0.95]}>
        <mesh>
          <sphereGeometry args={[0.45, 12, 10]} />
          <primitive object={dark} attach="material" />
          <Outlines thickness={0.03} color={OUTLINE} />
        </mesh>
        {[-0.2, 0.2].map((x) => (
          <group key={x} position={[x, 0.12, 0.36]}>
            <mesh>
              <sphereGeometry args={[0.15, 10, 8]} />
              <primitive object={white} attach="material" />
            </mesh>
            <mesh position={[0, 0, 0.11]}>
              <sphereGeometry args={[0.07, 8, 6]} />
              <primitive object={dark} attach="material" />
            </mesh>
          </group>
        ))}
        {/* Shut eyelids, while it sleeps. */}
        <group ref={lids}>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 0.12, 0.38]} scale={[1.05, 1.05, 0.6]}>
              <sphereGeometry args={[0.16, 10, 8]} />
              <primitive object={shell} attach="material" />
            </mesh>
          ))}
        </group>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.2, 0.5, 0.1]} rotation={[0.5, 0, side * -0.5]}>
            <cylinderGeometry args={[0.025, 0.025, 0.55, 5]} />
            <primitive object={dark} attach="material" />
          </mesh>
        ))}
      </group>
      {[-1, 1].flatMap((side) =>
        [-0.45, 0, 0.45].map((z, row) => (
          <mesh
            key={`${String(side)}${String(z)}`}
            ref={(leg) => {
              legs.current[(side + 1) * 1.5 + row] = leg;
            }}
            position={[side * 0.85, 0.35, z]}
            rotation={[0, 0, side * 0.9]}
          >
            <capsuleGeometry args={[0.06, 0.55, 3, 6]} />
            <primitive object={dark} attach="material" />
          </mesh>
        )),
      )}
    </group>
  );
}

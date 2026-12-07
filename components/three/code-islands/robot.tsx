"use client";

import { Outlines, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type RefObject, useEffect, useRef } from "react";
import type { Group, MeshBasicMaterial } from "three";
import { useToon } from "@/components/three/code-islands/toon";
import type { Paint } from "@/lib/game/rewards";

// What the robot's body reads from the walk, each frame.
export type Gait = {
  // How fast it walks, 0 to 1 of its full speed.
  pace: number;
  isOnGround: boolean;
};

export type Mood = "calm" | "joy" | "error";

const OUTLINE = "#0f172a";
const SCREEN = "#0b1020";
const EYES: Record<Mood, string> = { calm: "#67e8f9", joy: "#86efac", error: "#fb7185" };
// How long joy or an error shows on the face, in seconds.
const MOOD_SECONDS = 2.4;
// Seconds between blinks, and how long a blink lasts.
const BLINK_EVERY = 3.6;
const BLINK_SECONDS = 0.12;

type RobotProps = {
  paint: Paint;
  gait: RefObject<Gait>;
  // The verdict of the last challenge, and how many there have been: a new count shows its mood.
  verdict: "right" | "wrong" | null;
  verdicts: number;
  isMotionReduced: boolean;
};

// The robot, built from rounded shapes: a body, a head with a screen for a face, an antenna, two
// arms and two feet. Its feet are at -0.8, the capsule's bottom; it faces -z.
export function Robot({ paint, gait, verdict, verdicts, isMotionReduced }: RobotProps) {
  const body = useToon({ color: paint.body, rim: 0.45 });
  const trim = useToon({ color: paint.trim, rim: 0.3 });
  const screen = useToon({ color: SCREEN, rim: 0.2 });
  const lean = useRef<Group>(null);
  const head = useRef<Group>(null);
  const arms = useRef<(Group | null)[]>([]);
  const feet = useRef<(Group | null)[]>([]);
  const faces = useRef<Partial<Record<Mood, Group | null>>>({});
  const eyes = useRef<Group>(null);
  const bulb = useRef<MeshBasicMaterial>(null);
  const clock = useRef<{ time: number; stride: number; mood: Mood; moodUntil: number }>({
    time: 0,
    stride: 0,
    mood: "calm",
    moodUntil: 0,
  });

  // A new verdict shows on the face for a while.
  useEffect(() => {
    if (verdicts === 0 || verdict === null) return;
    clock.current.mood = verdict === "right" ? "joy" : "error";
    clock.current.moodUntil = clock.current.time + MOOD_SECONDS;
  }, [verdict, verdicts]);

  useFrame((_, delta) => {
    const state = clock.current;
    const step = Math.min(delta, 0.1);
    state.time += step;
    if (state.mood !== "calm" && state.time > state.moodUntil) state.mood = "calm";
    const { pace, isOnGround } = gait.current;

    for (const mood of ["calm", "joy", "error"] as const) {
      const face = faces.current[mood];
      if (face) face.visible = mood === state.mood;
    }
    bulb.current?.color.set(EYES[state.mood]);

    if (eyes.current) {
      const blink = state.time % BLINK_EVERY < BLINK_SECONDS && state.mood === "calm";
      eyes.current.scale.y = blink ? 0.15 : 1;
    }
    if (isMotionReduced || !lean.current) return;

    // Leans into the run, bobs while idle, stretches in the air.
    const isRunning = pace > 0.05 && isOnGround;
    state.stride = isRunning ? state.stride + step * 13 * pace : 0;
    const swing = Math.sin(state.stride);
    const targetLean = -0.28 * pace;
    lean.current.rotation.x += (targetLean - lean.current.rotation.x) * Math.min(step * 10, 1);
    const bob = isRunning ? Math.abs(swing) * 0.06 : Math.sin(state.time * 2.2) * 0.025;
    lean.current.position.y = bob;
    const stretch = isOnGround ? 1 : 1.1;
    const scale = lean.current.scale;
    scale.y += (stretch - scale.y) * Math.min(step * 12, 1);
    scale.x = 1 / Math.sqrt(scale.y);
    scale.z = scale.x;

    arms.current.forEach((arm, side) => {
      if (!arm) return;
      const sign = side === 0 ? 1 : -1;
      arm.rotation.x = isRunning ? swing * 0.9 * sign : Math.sin(state.time * 2.2) * 0.06;
      arm.rotation.z = (isOnGround ? 0.12 : 0.9) * sign;
    });
    feet.current.forEach((foot, side) => {
      if (!foot) return;
      const sign = side === 0 ? 1 : -1;
      foot.position.y = -0.7 + (isRunning ? Math.max(0, swing * sign) * 0.14 : 0);
      foot.position.z = isRunning ? swing * sign * 0.12 : 0;
    });
    if (head.current) {
      head.current.rotation.z = state.mood === "error" ? Math.sin(state.time * 18) * 0.08 : 0;
      head.current.position.y =
        0.36 + (state.mood === "joy" ? Math.abs(Math.sin(state.time * 9)) * 0.06 : 0);
    }
  });

  return (
    <group ref={lean}>
      {/* The body. */}
      <RoundedBox args={[0.62, 0.52, 0.48]} radius={0.16} smoothness={3} position={[0, -0.25, 0]}>
        <primitive object={body} attach="material" />
        <Outlines thickness={0.025} color={OUTLINE} />
      </RoundedBox>
      {/* A panel on the chest. */}
      <RoundedBox args={[0.3, 0.16, 0.04]} radius={0.04} position={[0, -0.2, -0.24]}>
        <primitive object={trim} attach="material" />
      </RoundedBox>

      <group ref={head} position={[0, 0.36, 0]}>
        <RoundedBox args={[0.74, 0.52, 0.56]} radius={0.18} smoothness={3}>
          <primitive object={trim} attach="material" />
          <Outlines thickness={0.025} color={OUTLINE} />
        </RoundedBox>
        <RoundedBox args={[0.58, 0.36, 0.06]} radius={0.08} position={[0, 0, -0.27]}>
          <primitive object={screen} attach="material" />
        </RoundedBox>
        {/* The face, on the screen: one set of eyes per mood. */}
        <group ref={eyes} position={[0, 0.01, -0.305]}>
          <group
            ref={(group) => {
              faces.current.calm = group;
            }}
          >
            {[-0.13, 0.13].map((x) => (
              <mesh key={x} position={[x, 0, 0]}>
                <capsuleGeometry args={[0.045, 0.08, 4, 8]} />
                <meshBasicMaterial color={EYES.calm} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <group
            ref={(group) => {
              faces.current.joy = group;
            }}
            visible={false}
          >
            {[-0.13, 0.13].map((x) => (
              <mesh key={x} position={[x, -0.03, 0]}>
                <torusGeometry args={[0.065, 0.022, 6, 16, Math.PI]} />
                <meshBasicMaterial color={EYES.joy} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <group
            ref={(group) => {
              faces.current.error = group;
            }}
            visible={false}
          >
            {[-0.13, 0.13].map((x) =>
              [Math.PI / 4, -Math.PI / 4].map((turn) => (
                <mesh
                  key={`${String(x)}${String(turn)}`}
                  position={[x, 0, 0]}
                  rotation={[0, 0, turn]}
                >
                  <boxGeometry args={[0.15, 0.035, 0.01]} />
                  <meshBasicMaterial color={EYES.error} toneMapped={false} />
                </mesh>
              )),
            )}
          </group>
        </group>
        {/* The antenna and its bulb, which takes the colour of the mood. */}
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.18, 6]} />
          <primitive object={trim} attach="material" />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <sphereGeometry args={[0.065, 12, 10]} />
          <meshBasicMaterial ref={bulb} color={EYES.calm} toneMapped={false} />
        </mesh>
      </group>

      {[0, 1].map((side) => (
        <group
          key={side}
          ref={(group) => {
            arms.current[side] = group;
          }}
          position={[side === 0 ? -0.38 : 0.38, -0.1, 0]}
        >
          <mesh position={[0, -0.17, 0]}>
            <capsuleGeometry args={[0.075, 0.22, 4, 8]} />
            <primitive object={body} attach="material" />
            <Outlines thickness={0.02} color={OUTLINE} />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <primitive object={trim} attach="material" />
          </mesh>
        </group>
      ))}
      {[0, 1].map((side) => (
        <group
          key={side}
          ref={(group) => {
            feet.current[side] = group;
          }}
          position={[side === 0 ? -0.16 : 0.16, -0.7, 0]}
        >
          <RoundedBox args={[0.18, 0.12, 0.26]} radius={0.05}>
            <primitive object={trim} attach="material" />
            <Outlines thickness={0.02} color={OUTLINE} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

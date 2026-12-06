"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  type AmbientLight,
  type DirectionalLight,
  type Group,
  type PointsMaterial,
  Sprite,
  type Texture,
} from "three";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Vec3 } from "@/lib/hero/layout";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { clouds, stars } from "@/lib/hero/sky";
import { blendLook, dayOf, easeDay, type Look, mixVec3 } from "@/lib/theme/atmosphere";
import { readMode, subscribeMode } from "@/lib/theme/mode";

// How far the scene is from the night to the day, 0 to 1, as one number that every part of it
// reads. It starts at the theme the page has, so a scene that starts in the day never shows the
// night first. Call it outside the Canvas and pass the ref in; <DayEasing> moves it.
export function useDayRef(): RefObject<number> {
  return useRef(dayOf(readMode()));
}

// Moves the day toward the page's theme, a little each frame, and asks for another frame while
// it moves and whenever the theme changes (a scene that is paused draws only when asked). It
// writes the progress on the canvas as `data-day`, which is how a test sees the change. The scene
// is never rebuilt: only numbers change.
export function DayEasing({ dayRef }: { dayRef: RefObject<number> }) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    canvas.dataset.day = dayRef.current.toFixed(2);

    return subscribeMode(invalidate);
  }, [canvas, dayRef, invalidate]);

  // Before every other frame callback, so that the whole frame has one day.
  useFrame((_, delta) => {
    const next = easeDay(
      dayRef.current,
      dayOf(readMode()),
      Math.min(delta, MAX_FRAME_SECONDS),
      prefersStillness,
    );
    if (next === dayRef.current) return;

    dayRef.current = next;
    canvas.dataset.day = next.toFixed(2);
    invalidate();
  }, -1);

  return null;
}

// Calls `apply` with the look of the day, but only when the day has changed since the last time:
// a scene at rest does no work.
export function useLook(dayRef: RefObject<number>, apply: (look: Look, day: number) => void) {
  const appliedRef = useRef(Number.NaN);

  useFrame(() => {
    const day = dayRef.current;
    if (day === appliedRef.current) return;

    appliedRef.current = day;
    apply(blendLook(day), day);
  });
}

type SceneLightsProps = {
  dayRef: RefObject<number>;
  // The two lights' intensities at night (the scale of the day's look multiplies them).
  ambient: number;
  sun: number;
  // Where the sun stands at night and by day; it moves between them.
  sunPositions: { night: Vec3; day: Vec3 };
};

// An ambient light and a sun whose colour, strength and place follow the day.
export function SceneLights({ dayRef, ambient, sun, sunPositions }: SceneLightsProps) {
  const ambientRef = useRef<AmbientLight>(null);
  const sunRef = useRef<DirectionalLight>(null);

  useLook(dayRef, (look, day) => {
    if (ambientRef.current) {
      ambientRef.current.color.set(look.ambient.color);
      ambientRef.current.intensity = ambient * look.ambient.scale;
    }
    if (sunRef.current) {
      sunRef.current.color.set(look.sun.color);
      sunRef.current.intensity = sun * look.sun.scale;
      sunRef.current.position.set(...mixVec3(sunPositions.night, sunPositions.day, day));
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={ambient} />
      <directionalLight ref={sunRef} position={sunPositions.night} intensity={sun} />
    </>
  );
}

// The hero's night sky: points of light placed by the picture's own data (lib/hero/sky.ts), fading
// out as the day comes. Each star's brightness is its colour.
export function Stars({ dayRef, glow }: { dayRef: RefObject<number>; glow: Texture }) {
  const groupRef = useRef<Group>(null);
  const materialRef = useRef<PointsMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);
  const [positions, levels] = useMemo(
    () => [
      new Float32Array(stars.flatMap(({ position }) => position)),
      new Float32Array(stars.flatMap(({ brightness }) => [brightness, brightness, brightness])),
    ],
    [],
  );

  useLook(dayRef, (look) => {
    if (materialRef.current) materialRef.current.opacity = look.stars;
    if (groupRef.current) groupRef.current.visible = look.stars > 0.001;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[levels, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={materialRef}
          map={glow}
          color="#e8eeff"
          size={3 * dpr}
          sizeAttenuation={false}
          vertexColors
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}

// The day's clouds: soft warm puffs behind the islands, fading in as the day comes.
export function Clouds({ dayRef, glow }: { dayRef: RefObject<number>; glow: Texture }) {
  const groupRef = useRef<Group>(null);

  useLook(dayRef, (look) => {
    const group = groupRef.current;
    if (!group) return;

    group.visible = look.clouds > 0.001;
    group.children.forEach((child, index) => {
      const cloud = clouds[index];
      if (child instanceof Sprite && cloud) child.material.opacity = look.clouds * cloud.opacity;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map(({ position, width, height }, index) => (
        <sprite key={index} position={position} scale={[width, height, 1]}>
          <spriteMaterial map={glow} color="#fff6ec" transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </group>
  );
}

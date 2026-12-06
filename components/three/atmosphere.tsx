"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useMemo, useRef } from "react";
import {
  type AmbientLight,
  Color,
  DataTexture,
  type DirectionalLight,
  type Fog,
  type Group,
  LinearFilter,
  type PointsMaterial,
  RGBAFormat,
  type ShaderMaterial,
  Sprite,
  type Texture,
} from "three";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Vec3 } from "@/lib/hero/layout";
import { domeClouds, domeStars } from "@/lib/game/sky";
import { createGlowPixels } from "@/lib/hero/glow";
import { MAX_FRAME_SECONDS } from "@/lib/hero/motion";
import { type Cloud, type Star, clouds as heroClouds, stars as heroStars } from "@/lib/hero/sky";
import { blendLook, dayOf, easeDay, type Look, looks, mixVec3 } from "@/lib/theme/atmosphere";
import { readMode, subscribeMode } from "@/lib/theme/mode";

const GLOW_PIXELS = 64;

// One soft round glow, as a texture: the sprites of the stars, the clouds and the islands' halos
// tint it. It is freed with the scene.
export function useGlowTexture(): Texture {
  const glow = useMemo(() => {
    const texture = new DataTexture(
      createGlowPixels(GLOW_PIXELS),
      GLOW_PIXELS,
      GLOW_PIXELS,
      RGBAFormat,
    );
    texture.magFilter = LinearFilter;
    texture.minFilter = LinearFilter;
    texture.needsUpdate = true;

    return texture;
  }, []);

  useEffect(
    () => () => {
      glow.dispose();
    },
    [glow],
  );

  return glow;
}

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
    canvas.setAttribute("data-day", dayRef.current.toFixed(2));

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
    canvas.setAttribute("data-day", next.toFixed(2));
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

type SkyProps = { dayRef: RefObject<number>; glow: Texture };

// The night sky: points of light, by default the hero's, placed once (lib/hero/sky.ts), fading out as the day comes. Each star's brightness is its colour. They are
// the sky, so the scene's fog does not touch them.
export function Stars({ dayRef, glow, field = heroStars }: SkyProps & { field?: readonly Star[] }) {
  const groupRef = useRef<Group>(null);
  const materialRef = useRef<PointsMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);
  const [positions, levels] = useMemo(
    () => [
      new Float32Array(field.flatMap(({ position }) => position)),
      new Float32Array(field.flatMap(({ brightness }) => [brightness, brightness, brightness])),
    ],
    [field],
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
          fog={false}
        />
      </points>
    </group>
  );
}

// The day's clouds: soft warm puffs, by default the hero's, behind the islands, fading in as the
// day comes.
export function Clouds({
  dayRef,
  glow,
  field = heroClouds,
}: SkyProps & { field?: readonly Cloud[] }) {
  const groupRef = useRef<Group>(null);

  useLook(dayRef, (look) => {
    const group = groupRef.current;
    if (!group) return;

    group.visible = look.clouds > 0.001;
    group.children.forEach((child, index) => {
      if (child instanceof Sprite) child.material.opacity = look.clouds * field[index].opacity;
    });
  });

  return (
    <group ref={groupRef}>
      {field.map(({ position, width, height }, index) => (
        <sprite key={index} position={position} scale={[width, height, 1]}>
          <spriteMaterial
            map={glow}
            color="#fff6ec"
            transparent
            depthWrite={false}
            opacity={0}
            fog={false}
          />
        </sprite>
      ))}
    </group>
  );
}

// A triangle that covers the screen, whatever the camera does: its corners are in clip space, and
// the vertex shader puts them on the far plane.
const BACKDROP_CORNERS = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
const backdropVertex = /* glsl */ `
  varying float vHeight;
  void main() {
    vHeight = position.y * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`;
const backdropFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  varying float vHeight;
  void main() {
    gl_FragColor = vec4(mix(uHorizon, uTop, smoothstep(0.0, 1.0, vHeight)), 1.0);
    #include <colorspace_fragment>
  }
`;

// The colour that the uniform `name` holds.
function colorUniform(material: ShaderMaterial, name: string): Color | undefined {
  const value: unknown = material.uniforms[name].value;

  return value instanceof Color ? value : undefined;
}

// A colour the sky leans toward, and how far, 0 to 1: the hero's flight takes the colour of the
// direction it flies to.
export type SkyTint = { color: string; amount: number };

// The sky behind everything: a vertical gradient from the horizon's colour at the bottom of the
// screen to the top's, drawn first, with no depth. It is a screen-space picture, so it needs no
// size and no place, and it changes colour with the day, and with `tintRef` when one is given.
export function SkyBackdrop({
  dayRef,
  tintRef,
}: {
  dayRef: RefObject<number>;
  tintRef?: RefObject<SkyTint | null>;
}) {
  const materialRef = useRef<ShaderMaterial>(null);
  const appliedRef = useRef({ day: Number.NaN, amount: 0 });
  const uniforms = useMemo(
    () => ({
      uTop: { value: new Color(looks.night.sky.top) },
      uHorizon: { value: new Color(looks.night.sky.horizon) },
    }),
    [],
  );
  const tintColor = useMemo(() => new Color(), []);

  // Only when the day or the tint has changed: a sky at rest does no work.
  useFrame(() => {
    const material = materialRef.current;
    if (!material) return;

    const day = dayRef.current;
    const tint = tintRef?.current ?? null;
    const amount = tint?.amount ?? 0;
    const applied = appliedRef.current;
    if (day === applied.day && amount === applied.amount) return;

    appliedRef.current = { day, amount };
    const look = blendLook(day);
    const top = colorUniform(material, "uTop")?.set(look.sky.top);
    const horizon = colorUniform(material, "uHorizon")?.set(look.sky.horizon);
    if (tint && amount > 0) {
      tintColor.set(tint.color);
      top?.lerp(tintColor, amount * 0.35);
      horizon?.lerp(tintColor, amount * 0.55);
    }
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[BACKDROP_CORNERS, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={backdropVertex}
        fragmentShader={backdropFragment}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

// The scene's fog, in the horizon's colour so that far things melt into the sky. It is made once;
// its colour and its reach follow the day.
export function SkyFog({ dayRef }: { dayRef: RefObject<number> }) {
  const fogRef = useRef<Fog>(null);

  useLook(dayRef, (look) => {
    const fog = fogRef.current;
    if (!fog) return;

    fog.color.set(look.sky.horizon);
    fog.near = look.fog.near;
    fog.far = look.fog.far;
  });

  return (
    <fog
      ref={fogRef}
      attach="fog"
      args={[looks.night.sky.horizon, looks.night.fog.near, looks.night.fog.far]}
    />
  );
}

// The stars of the night and the clouds of the day on a sphere round the camera, for a scene whose
// camera moves: the sphere goes where the camera goes, so the sky never gets nearer.
export function Dome({ dayRef, glow }: SkyProps) {
  const groupRef = useRef<Group>(null);
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    groupRef.current?.position.copy(camera.position);
  });

  return (
    <group ref={groupRef}>
      <Stars dayRef={dayRef} glow={glow} field={domeStars} />
      <Clouds dayRef={dayRef} glow={glow} field={domeClouds} />
    </group>
  );
}

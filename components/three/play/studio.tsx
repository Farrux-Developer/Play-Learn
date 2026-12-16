"use client";

import { ContactShadows } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Fragment, type RefObject, useEffect, useMemo, useRef } from "react";
import {
  BackSide,
  BoxGeometry,
  Color,
  type DirectionalLight,
  type Fog,
  type Group,
  type HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
} from "three";
import { SkyBackdrop, useDaylight, useLook } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { useEngine } from "@/components/three/play/engine";
import type { RenderPlan } from "@/lib/play/settings";
import { turned } from "@/lib/theme/daylight";

// The studio's light panels: a room of soft boxes round the scene, warm key, pale fill, sand from
// the floor. Rendered once into an environment map, so high dynamic range light costs no download.
type Panel = {
  at: readonly [number, number, number];
  size: readonly [number, number, number];
  colour: string;
  strength: number;
};
const PANELS: readonly Panel[] = [
  { at: [6, 7, 4], size: [0.2, 5, 6], colour: "#ffd9a8", strength: 9 },
  { at: [-7, 5, -3], size: [0.2, 4, 7], colour: "#fff1de", strength: 3.2 },
  { at: [0, 9, 0], size: [8, 0.2, 5], colour: "#fff4e4", strength: 5 },
  { at: [1, 3, -8], size: [6, 3, 0.2], colour: "#f6c79c", strength: 2.4 },
  { at: [0, -6, 0], size: [16, 0.2, 16], colour: "#c99b6c", strength: 0.55 },
];
const ROOM = "#b59f88";

function studioRoom(): { scene: Scene; dispose: () => void } {
  const scene = new Scene();
  const box = new BoxGeometry();
  const materials: MeshBasicMaterial[] = [];
  const add = (colour: Color, scale: readonly [number, number, number], isRoom = false) => {
    const material = new MeshBasicMaterial({ color: colour });
    if (isRoom) material.side = BackSide;
    materials.push(material);
    const mesh = new Mesh(box, material);
    mesh.scale.set(...scale);
    scene.add(mesh);

    return mesh;
  };
  add(new Color(ROOM).multiplyScalar(0.8), [20, 20, 20], true);
  for (const { at, size, colour, strength } of PANELS) {
    add(new Color(colour).multiplyScalar(strength), size).position.set(...at);
  }

  return {
    scene,
    dispose: () => {
      box.dispose();
      for (const material of materials) material.dispose();
    },
  };
}

function useStudioLight(dayRef: RefObject<number>) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = studioRoom();
    const target = generator.fromScene(room.scene, 0.035);
    room.dispose();
    generator.dispose();
    assign(scene, { environment: target.texture });
    invalidate();

    return () => {
      assign(scene, { environment: null });
      target.dispose();
    };
  }, [gl, scene, invalidate]);

  useLook(dayRef, (_, day) => {
    assign(scene, { environmentIntensity: 0.34 + 0.3 * day });
  });
}

const SUN = [7, 13, 6] as const;
const SUN_COLOUR = "#ffe2bd";
const SKY_COLOUR = "#fff3e2";
// Only ever used within one call.
const tint = new Color();
// How far round the character the sun's shadows reach.
const REACH = 16;

// The sun, whose shadow map follows the character, so that it stays sharp on a long level. It
// moves in whole steps of a few texels, or the shadows' edges would swim.
function Sun({ dayRef, shadowMap }: { dayRef: RefObject<number>; shadowMap: number }) {
  const { actor } = useEngine();
  const sunRef = useRef<DirectionalLight>(null);
  const skyRef = useRef<HemisphereLight>(null);
  const from = useRef<readonly [number, number, number]>(SUN);

  useDaylight(dayRef, (_, day, light) => {
    if (sunRef.current) {
      sunRef.current.intensity = 1.1 + 1.5 * day;
      sunRef.current.color.set(SUN_COLOUR).multiply(tint.setRGB(...light.key));
      from.current = turned(SUN, light.turn);
    }
    if (skyRef.current) {
      skyRef.current.intensity = 0.25 + 0.25 * day;
      skyRef.current.color.set(SKY_COLOUR).multiply(tint.setRGB(...light.sky));
    }
  });

  useFrame(() => {
    const sun = sunRef.current;
    if (!sun) return;
    const x = Math.round(actor.position.x / 2) * 2;
    const y = Math.round(actor.position.y / 2) * 2;
    const z = Math.round(actor.position.z / 2) * 2;
    sun.target.position.set(x, y, z);
    sun.target.updateMatrixWorld();
    sun.position.set(x + from.current[0], y + from.current[1], z + from.current[2]);
  });

  return (
    <>
      <hemisphereLight ref={skyRef} args={[SKY_COLOUR, "#b98d63", 0.4]} />
      <directionalLight
        key={shadowMap}
        ref={sunRef}
        color={SUN_COLOUR}
        intensity={2.2}
        castShadow={shadowMap > 0}
        shadow-mapSize={[Math.max(shadowMap, 1), Math.max(shadowMap, 1)]}
        shadow-radius={5}
        shadow-blurSamples={12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-REACH, REACH, REACH, -REACH, 1, 46]} />
      </directionalLight>
    </>
  );
}

// The effects' composer switches the renderer's own clearing off, and the contact shadow would then
// draw each frame over the last. One of these stands on either side of it: they run in that order.
function AutoClear({ isOn }: { isOn: boolean }) {
  useFrame(({ gl }) => {
    assign(gl, { autoClear: isOn });
  });

  return null;
}

// The soft dark patch where the character and what is beside it meet the ground.
function Contact({ resolution }: { resolution: number }) {
  const { actor } = useEngine();
  const groupRef = useRef<Group>(null);

  useFrame(() => {
    groupRef.current?.position.set(actor.position.x, actor.floor + 0.015, actor.position.z);
  });

  return (
    <group ref={groupRef}>
      <Fragment key={resolution}>
        <AutoClear isOn />
        <ContactShadows
          resolution={resolution}
          scale={2.6}
          far={1.1}
          blur={1.6}
          opacity={0.5}
          color="#3a2417"
        />
        <AutoClear isOn={false} />
      </Fragment>
    </group>
  );
}

// The light, the sky and the fog of a level, by the page's theme and the plan of the quality.
export function Studio({
  dayRef,
  plan,
}: {
  dayRef: RefObject<number>;
  plan: Pick<RenderPlan, "shadowMap" | "contact" | "far">;
}) {
  const fogRef = useRef<Fog>(null);
  useStudioLight(dayRef);
  useLook(dayRef, (look) => {
    fogRef.current?.color.set(look.sky.horizon);
  });
  const args = useMemo(
    () => ["#f7efe1", plan.far * 0.45, plan.far] as [string, number, number],
    [plan.far],
  );

  return (
    <>
      <SkyBackdrop dayRef={dayRef} />
      <fog key={plan.far} ref={fogRef} attach="fog" args={args} />
      <Sun dayRef={dayRef} shadowMap={plan.shadowMap} />
      {plan.contact > 0 && <Contact resolution={plan.contact} />}
    </>
  );
}

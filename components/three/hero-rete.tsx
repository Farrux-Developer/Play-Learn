"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  type InstancedMesh,
  Matrix4,
  PlaneGeometry,
  type ShaderMaterial,
} from "three";
import { useLook } from "@/components/three/atmosphere";
import { landmarkGeometry } from "@/components/three/hero-geometry";
import {
  createGirihMaterial,
  createLandmarkMaterial,
  createShadowMaterial,
} from "@/components/three/hero-materials";
import { useKit } from "@/components/three/kit/scene-kit";
import type { HeroClock } from "@/components/three/island";
import { type Arrangement, type Rete } from "@/lib/hero/layout";
import { reteAngle } from "@/lib/hero/motion";
import { girihDisc, RETE, reteMesh, SHADOW_INK, shadowDiscs } from "@/lib/hero/rete";

// The disc lies a hair under the ring's band, and the shadows between the two, so that nothing
// flickers where they meet.
const DISC_Y = -0.012;
const SHADOW_Y = -0.004;

const ignoreRays = () => undefined;

function turnRete(group: Group | null, seconds: number) {
  if (group) group.rotation.y = reteAngle(seconds);
}

// One wood astrolabe ring with its scale, and the faint girih disc inside it, turning together
// once per RETE_TURN_SECONDS about the ring's centre.
export function HeroRete({ rete, clockRef }: { rete: Rete; clockRef: RefObject<HeroClock> }) {
  const kit = useKit();
  const groupRef = useRef<Group>(null);
  const ring = useMemo(() => landmarkGeometry(reteMesh(rete.radius)), [rete.radius]);
  const ringMaterial = useMemo(() => createLandmarkMaterial(kit), [kit]);
  const disc = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(Float32Array.from(girihDisc(rete.radius).positions), 3),
    );

    return geometry;
  }, [rete.radius]);
  const discMaterial = useMemo(() => createGirihMaterial(rete.radius), [rete.radius]);

  useEffect(
    () => () => {
      ring.dispose();
      disc.dispose();
    },
    [ring, disc],
  );
  useEffect(
    () => () => {
      ringMaterial.dispose();
      discMaterial.dispose();
    },
    [ringMaterial, discMaterial],
  );

  useFrame(() => {
    turnRete(groupRef.current, clockRef.current.seconds);
  });

  return (
    <group ref={groupRef} position={rete.centre}>
      <mesh geometry={ring} material={ringMaterial} raycast={ignoreRays} />
      <mesh
        geometry={disc}
        material={discMaterial}
        position-y={DISC_Y}
        renderOrder={1}
        raycast={ignoreRays}
      />
    </group>
  );
}

function placeShadows(mesh: InstancedMesh | null, arrangement: Arrangement) {
  if (!mesh) return;
  const matrix = new Matrix4();
  shadowDiscs(arrangement).forEach(({ centre, radius }, index) => {
    matrix
      .makeScale(radius * 2, 1, radius * 2)
      .setPosition(centre[0], centre[1] + SHADOW_Y, centre[2]);
    mesh.setMatrixAt(index, matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

function inkShadows(material: ShaderMaterial, inks: { night: Color; day: Color }, day: number) {
  const color: unknown = material.uniforms.uColor.value;
  if (color instanceof Color) color.lerpColors(inks.night, inks.day, day);
}

// The soft shadow disc under each island, on the plane of the rete it stands on: one instanced
// quad, so all four are one draw call.
export function ShadowDiscs({
  arrangement,
  dayRef,
}: {
  arrangement: Arrangement;
  dayRef: RefObject<number>;
}) {
  const meshRef = useRef<InstancedMesh>(null);
  const count = shadowDiscs(arrangement).length;
  const geometry = useMemo(() => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const material = useMemo(() => createShadowMaterial(RETE.shadowOpacity), []);
  const inks = useMemo(
    () => ({ night: new Color(SHADOW_INK.night), day: new Color(SHADOW_INK.day) }),
    [],
  );
  const invalidate = useThree((state) => state.invalidate);

  // Before the first frame draws them, so that no disc ever shows at the origin.
  useLayoutEffect(() => {
    placeShadows(meshRef.current, arrangement);
    invalidate();
  }, [arrangement, count, invalidate]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useLook(dayRef, (_, day) => {
    inkShadows(material, inks, day);
  });

  return (
    <instancedMesh
      // A new count needs a new mesh.
      key={count}
      ref={meshRef}
      args={[geometry, material, count]}
      renderOrder={2}
      frustumCulled={false}
      raycast={ignoreRays}
    />
  );
}

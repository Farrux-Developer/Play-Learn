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
import { type Carousel, placeAt } from "@/lib/hero/carousel";
import { type Arrangement, arrangements, REST_ANGLE } from "@/lib/hero/layout";
import { girihDisc, RETE, reteMesh, SHADOW_INK, shadowDiscs } from "@/lib/hero/rete";

// The disc lies a hair under the ring's band, and the shadows between the two, so that nothing
// flickers where they meet.
const DISC_Y = -0.012;
const SHADOW_Y = -0.004;

const ignoreRays = () => undefined;

function turnRete(group: Group | null, { angle }: Carousel) {
  if (group) group.rotation.y = angle - REST_ANGLE;
}

type RingProps = {
  arrangement: Arrangement;
  carouselRef: RefObject<Carousel>;
};

// The carousel's wooden ring with its scale, and the faint girih disc inside it, turning with the
// islands that stand on it.
export function HeroRete({ arrangement, carouselRef }: RingProps) {
  const { rete } = arrangements[arrangement];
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
    turnRete(groupRef.current, carouselRef.current);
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

// Each disc under its island, as large as the island is now.
function placeShadows(
  mesh: InstancedMesh | null,
  matrix: Matrix4,
  arrangement: Arrangement,
  carousel: Carousel,
) {
  if (!mesh) return;
  shadowDiscs(arrangement).forEach(({ centre, radius }, index) => {
    const { position, scale } = placeAt(arrangement, carousel, index);
    matrix
      .makeScale(radius * 2 * scale, 1, radius * 2 * scale)
      .setPosition(position[0], centre[1] + SHADOW_Y, position[2]);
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
  carouselRef,
  dayRef,
}: RingProps & { dayRef: RefObject<number> }) {
  const meshRef = useRef<InstancedMesh>(null);
  const count = shadowDiscs(arrangement).length;
  const geometry = useMemo(() => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const material = useMemo(() => createShadowMaterial(RETE.shadowOpacity), []);
  const inks = useMemo(
    () => ({ night: new Color(SHADOW_INK.night), day: new Color(SHADOW_INK.day) }),
    [],
  );
  const matrix = useMemo(() => new Matrix4(), []);
  const invalidate = useThree((state) => state.invalidate);

  // Before the first frame draws them, so that no disc ever shows at the origin.
  useLayoutEffect(() => {
    placeShadows(meshRef.current, matrix, arrangement, carouselRef.current);
    invalidate();
  }, [arrangement, carouselRef, matrix, count, invalidate]);

  useFrame(() => {
    placeShadows(meshRef.current, matrix, arrangement, carouselRef.current);
  });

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

"use client";

import { useThree } from "@react-three/fiber";
import { type Ref, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import {
  Color,
  DataTexture,
  type InstancedMesh,
  LinearFilter,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  RGBAFormat,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { neutrals } from "@/lib/design-tokens";
import { blobPixels, liftedBlob } from "@/lib/scene-kit/blob";

// One thing's shadow: where it stands on the ground, how wide it is, and how high it floats.
export type Blob = { x: number; z: number; radius: number; height?: number };

// For a scene that moves its things every frame: place the blobs again from useFrame, with no
// React render in between.
export type BlobShadowsHandle = { place: (blobs: readonly Blob[]) => void };

type BlobShadowsProps = {
  blobs: readonly Blob[];
  // The most blobs at once; the length of `blobs` by default.
  capacity?: number;
  // The height of the ground the blobs lie on.
  y?: number;
  // How dark a blob is at its middle, on the ground.
  opacity?: number;
  ref?: Ref<BlobShadowsHandle>;
};

const PIXELS = 32;
const DRAW_ABOVE = 0.02;

function createTexture(): DataTexture {
  const texture = new DataTexture(blobPixels(PIXELS), PIXELS, PIXELS, RGBAFormat);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;

  return texture;
}

// The ink of the night's page, see-through. Each blob's strength (liftedBlob) reaches the shader as
// the red of its instance colour, and the shader multiplies the alpha by it instead of the colour.
function createMaterial(texture: DataTexture, opacity: number): MeshBasicMaterial {
  const material = new MeshBasicMaterial({
    map: texture,
    color: new Color(neutrals.background),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      ["#if defined( USE_COLOR )", "diffuseColor.a *= vColor.r;", "#endif"].join("\n"),
    );
  };
  material.customProgramCacheKey = () => "kit-blob";

  return material;
}

const ignoreRays = () => undefined;

// Blob shadows (docs/superpowers/specs/2026-12-11-redesign-design.md, section 5: no real-time
// shadows): one soft dark disc under each thing, every disc one instance of a single quad, so all
// of them are one draw call. A floating thing's disc is wider and fainter. They take no clicks.
export function BlobShadows({
  blobs,
  capacity = blobs.length,
  y = 0,
  opacity = 0.32,
  ref,
}: BlobShadowsProps) {
  const mesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const geometry = useMemo(() => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const texture = useMemo(() => createTexture(), []);
  const material = useMemo(() => createMaterial(texture, opacity), [texture, opacity]);
  const helpers = useMemo(() => ({ dummy: new Object3D(), strength: new Color() }), []);

  const place = useCallback(
    (next: readonly Blob[]) => {
      const instances = mesh.current;
      if (!instances) return;
      const { dummy, strength } = helpers;
      const shown = next.slice(0, capacity);
      for (const [index, blob] of shown.entries()) {
        const lifted = liftedBlob(blob.radius, blob.height ?? 0);
        dummy.position.set(blob.x, y + DRAW_ABOVE, blob.z);
        dummy.scale.set(lifted.radius * 2, 1, lifted.radius * 2);
        dummy.updateMatrix();
        instances.setMatrixAt(index, dummy.matrix);
        instances.setColorAt(index, strength.setScalar(lifted.strength));
      }
      instances.count = shown.length;
      instances.instanceMatrix.needsUpdate = true;
      if (instances.instanceColor) instances.instanceColor.needsUpdate = true;
      invalidate();
    },
    [helpers, capacity, y, invalidate],
  );

  useImperativeHandle(ref, () => ({ place }), [place]);

  useEffect(() => {
    place(blobs);
  }, [place, blobs]);

  useEffect(
    () => () => {
      geometry.dispose();
      texture.dispose();
    },
    [geometry, texture],
  );

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, Math.max(1, capacity)]}
      frustumCulled={false}
      raycast={ignoreRays}
    />
  );
}

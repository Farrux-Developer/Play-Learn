// The hero scene's Three.js side (components/three/hero-geometry.ts): the landmarks' plain meshes
// become geometry with the same corners and colours, and a moving part's copies are placed where
// lib/landmarks/model.ts says they are.
import {
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  Vector3,
} from "three";
import { describe, expect, it } from "vitest";
import { composeTransforms, landmarkGeometry, partPlacer } from "@/components/three/hero-geometry";
import { stageViewOffset } from "@/lib/hero/view";
import { buildLandmark } from "@/lib/landmarks";
import { toLinear } from "@/lib/landmarks/colour";
import { flatNormals, triangleCount } from "@/lib/landmarks/mesh";
import {
  copiesOf,
  copyTransforms,
  glowAt,
  lampMask,
  type MovingPart,
  sequenceCount,
  trimMask,
} from "@/lib/landmarks/model";
import { landmarkIds } from "@/lib/landmarks/tones";
import { applyTransform, type Transform, type Vec3 } from "@/lib/landmarks/vec";

const transforms: Transform[] = [
  { scale: [1, 2, 0.5], rotation: [0.3, -0.7, 1.1], position: [0.2, 0.1, -0.4] },
  { rotation: [0, 1.9, 0] },
  { scale: 0.8, position: [-1, 0.5, 2] },
];
const probe: Vec3 = [0.3, -0.2, 0.9];

describe("composeTransforms", () => {
  it("places a point as lib/landmarks/vec.ts does, the first transform innermost", () => {
    const expected = transforms.reduce(applyTransform, probe);
    const placed = new Vector3(...probe).applyMatrix4(composeTransforms(transforms, new Matrix4()));

    expect(placed.x).toBeCloseTo(expected[0], 10);
    expect(placed.y).toBeCloseTo(expected[1], 10);
    expect(placed.z).toBeCloseTo(expected[2], 10);
  });
});

describe.each(landmarkIds)("the %s landmark's geometry", (id) => {
  const model = buildLandmark(id, "scene");
  const geometry = landmarkGeometry(model.body, { marks: true });

  it("keeps every corner and turns its colours into linear light", () => {
    const corners = triangleCount(model.body) * 3;

    expect(geometry.getAttribute("position").count).toBe(corners);
    expect(geometry.getAttribute("normal").count).toBe(corners);
    const color = geometry.getAttribute("color");
    const first = toLinear([
      model.body.colors[0] ?? 0,
      model.body.colors[1] ?? 0,
      model.body.colors[2] ?? 0,
    ]);
    expect(color.getX(0)).toBeCloseTo(first[0], 6);
    expect(color.getY(0)).toBeCloseTo(first[1], 6);
    expect(color.getZ(0)).toBeCloseTo(first[2], 6);
  });

  it("gives each face its own normal, so the shading stays flat", () => {
    const normals = flatNormals(model.body);
    const ours = geometry.getAttribute("normal").array;
    for (let index = 0; index < normals.length; index += 97) {
      expect(ours[index]).toBeCloseTo(normals[index] ?? 0, 5);
    }
  });

  it("marks the gilt trim, corner by corner", () => {
    expect(Array.from(geometry.getAttribute("trim").array)).toEqual(trimMask(model.body));
  });

  it("marks the lamps, corner by corner", () => {
    expect(Array.from(geometry.getAttribute("lamp").array)).toEqual(lampMask(model.body));
  });

  it("marks each moving part's trim too, so its gilt brightens with the body's", () => {
    for (const part of model.parts) {
      const marked = landmarkGeometry(part.mesh, { marks: true });

      expect(Array.from(marked.getAttribute("trim").array), part.name).toEqual(trimMask(part.mesh));
      expect(Array.from(marked.getAttribute("lamp").array), part.name).toEqual(lampMask(part.mesh));
    }
  });

  it("leaves the marks out unless asked", () => {
    const plain = landmarkGeometry(model.body);

    expect(plain.hasAttribute("trim")).toBe(false);
    expect(plain.hasAttribute("lamp")).toBe(false);
  });

  // Where the model puts a copy, as a matrix (placing a point as lib/landmarks/vec.ts does, which
  // the composeTransforms test above checks).
  const modelMatrix = (part: MovingPart, copy: number, seconds: number) =>
    composeTransforms(copyTransforms(part, copy, seconds), new Matrix4());

  function expectSameMatrix(actual: Matrix4, expected: Matrix4, label: string) {
    for (const [index, value] of expected.elements.entries()) {
      expect(actual.elements[index], label).toBeCloseTo(value, 6);
    }
  }

  function instanced(part: MovingPart) {
    const copies = copiesOf(part).length;
    const partGeometry = landmarkGeometry(part.mesh, part.glow ? { glowCopies: copies } : {});

    return new InstancedMesh(partGeometry, new MeshBasicMaterial(), copies);
  }

  // Frames through two minutes, so that every sequence, pulse, hop and loop comes round.
  const frames = Array.from({ length: 160 }, (_, frame) => frame * 0.77);

  it("places each moving part's copies where the model says, frame after frame", () => {
    for (const part of model.parts) {
      const mesh = instanced(part);
      const place = partPlacer(part);
      for (const seconds of frames) {
        place(mesh, seconds);
        for (let copy = 0; copy < mesh.count; copy += 1) {
          const matrix = new Matrix4();
          mesh.getMatrixAt(copy, matrix);
          const label = `${part.name} ${String(copy)} at ${String(seconds)}`;
          const shown = copy < sequenceCount(part, seconds) || part.motion.kind !== "sequence";
          if (part.motion.kind === "sequence" && part.motion.effect === "show") {
            expect(matrix.determinant() !== 0, label).toBe(shown);
          }
          if (matrix.determinant() !== 0) {
            expectSameMatrix(matrix, modelMatrix(part, copy, seconds), label);
          }
          const glow = mesh.geometry.getAttribute("glowLevel");
          if (glow instanceof InstancedBufferAttribute) {
            expect(glow.getX(copy), label).toBeCloseTo(glowAt(part, copy, seconds), 6);
          }
        }
      }
    }
  });

  it("sends the GPU only what changed: still copies once, a sprite's rows as they appear", () => {
    for (const part of model.parts) {
      const mesh = instanced(part);
      const place = partPlacer(part);
      place(mesh, 0);
      const { motion } = part;
      const glow = mesh.geometry.getAttribute("glowLevel");
      for (const seconds of frames.slice(1)) {
        const matrices = mesh.instanceMatrix.version;
        const levels = glow instanceof InstancedBufferAttribute ? glow.version : 0;
        const before = Array.from({ length: mesh.count }, (_, copy) =>
          glowAt(part, copy, seconds - 0.77),
        );
        const rows = sequenceCount(part, seconds - 0.77);
        place(mesh, seconds);
        const moved = mesh.instanceMatrix.version !== matrices;
        if (motion.kind === "pulse" || (motion.kind === "sequence" && motion.effect === "glow")) {
          expect(moved, part.name).toBe(false);
        } else if (motion.kind === "sequence") {
          expect(moved, part.name).toBe(sequenceCount(part, seconds) !== rows);
        } else {
          expect(moved, part.name).toBe(true);
        }
        if (glow instanceof InstancedBufferAttribute) {
          const changed = before.some(
            (level, copy) => Math.fround(level) !== Math.fround(glowAt(part, copy, seconds)),
          );
          expect(glow.version !== levels, part.name).toBe(changed);
        }
      }
    }
  });

  it("writes the still copies again into a new mesh", () => {
    for (const part of model.parts) {
      const place = partPlacer(part);
      place(instanced(part), 0);
      const fresh = instanced(part);
      place(fresh, 0);
      const matrix = new Matrix4();
      fresh.getMatrixAt(0, matrix);
      if (part.motion.kind !== "sequence" || sequenceCount(part, 0) > 0) {
        expectSameMatrix(matrix, modelMatrix(part, 0, 0), part.name);
      }
    }
  });
});

describe("stageViewOffset", () => {
  const stage = { left: 500, top: 40, width: 600, height: 450 };
  const canvas = { left: 0, top: 0, width: 1200, height: 560 };

  it("changes nothing when the canvas is the stage", () => {
    expect(stageViewOffset(stage, stage)).toEqual({
      fullWidth: 600,
      fullHeight: 450,
      x: 0,
      y: 0,
      width: 600,
      height: 450,
    });
  });

  it("extends the stage's view over a canvas that is larger than the stage", () => {
    expect(stageViewOffset(canvas, stage)).toEqual({
      fullWidth: 600,
      fullHeight: 450,
      x: -500,
      y: -40,
      width: 1200,
      height: 560,
    });
  });
});

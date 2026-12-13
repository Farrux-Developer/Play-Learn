// The Koshin hero's camera: fov 24, about 22 degrees above the islands, no parallax; the frame
// each arrangement is drawn in, and where the names hang under the islands.
import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { arrangements, NAME_ROW } from "@/lib/hero/layout";
import { BOB_HEIGHT, slotTransform } from "@/lib/hero/motion";
import {
  FRAME_MARGIN,
  frameAspect,
  frameCamera,
  frameIn,
  HERO_CAMERA,
  heroCamera,
  heroEye,
  islandBox,
  namePlaces,
  projectPoint,
} from "@/lib/hero/view";
import { bareIsland } from "@/lib/landmarks";
import { placeMesh } from "@/lib/landmarks/mesh";
import { meshAt } from "@/lib/landmarks/model";
import type { Vec3 } from "@/lib/landmarks/vec";

// Where Three.js's own camera puts a point, as shares of its view from the top left corner.
function threeProjects(camera: PerspectiveCamera, point: Vec3) {
  const projected = new Vector3(...point).project(camera);

  return { x: (projected.x + 1) / 2, y: (1 - projected.y) / 2 };
}

const shapes = { arc: [1.34, 1.6, 1.9, 2.2, 2.5, 3.2], grid: [0.42, 0.56, 0.75, 1, 1.33] } as const;
const probes: Vec3[] = [
  [0, 0, 0],
  [3.1, 1.4, -0.8],
  [-4.2, -1.9, 1.1],
  [1.5, 5.6, -1.4],
];

describe.each(["arc", "grid"] as const)("the hero camera for the %s", (arrangement) => {
  it("projects as Three.js's PerspectiveCamera does", () => {
    for (const aspect of shapes[arrangement]) {
      const view = heroCamera(arrangement, aspect);
      const camera = new PerspectiveCamera(view.fov, view.aspect, view.near, view.far);
      camera.position.set(...view.position);
      camera.lookAt(...view.target);
      camera.updateMatrixWorld();
      for (const probe of probes) {
        const ours = projectPoint(view, probe);
        const theirs = threeProjects(camera, probe);

        expect(ours.x).toBeCloseTo(theirs.x, 10);
        expect(ours.y).toBeCloseTo(theirs.y, 10);
      }
    }
  });

  it("looks down at about 22 degrees, from the same place at every shape: no parallax", () => {
    const { position, target } = heroCamera(arrangement, 1);
    const elevation = Math.atan2(
      position[1] - target[1],
      Math.hypot(position[0] - target[0], position[2] - target[2]),
    );

    expect((elevation * 180) / Math.PI).toBeCloseTo(HERO_CAMERA.elevation);
    for (const aspect of shapes[arrangement]) {
      expect(heroCamera(arrangement, aspect).position).toEqual(position);
      expect(heroCamera(arrangement, aspect).target).toEqual(target);
    }
    expect(heroEye(arrangement)).toEqual(position);
  });

  it("keeps a 24 degree field on a stage at least as wide as the frame, and opens it on a narrower one", () => {
    const frame = frameAspect(arrangement);

    expect(heroCamera(arrangement, frame).fov).toBeCloseTo(24);
    expect(heroCamera(arrangement, frame * 1.5).fov).toBeCloseTo(24);
    expect(heroCamera(arrangement, frame * 0.8).fov).toBeGreaterThan(24);
    expect(heroCamera(arrangement, Number.NaN)).toEqual(frameCamera(arrangement));
  });

  it("shows the frame whole and centred, so the still, the names and the scene agree", () => {
    const frameView = frameCamera(arrangement);
    for (const aspect of shapes[arrangement]) {
      const box = frameIn(arrangement, aspect);
      const view = heroCamera(arrangement, aspect);

      expect(Math.max(box.width, box.height)).toBeCloseTo(1);
      expect(box.left * 2 + box.width).toBeCloseTo(1);
      expect(box.top * 2 + box.height).toBeCloseTo(1);
      expect((box.width * aspect) / box.height).toBeCloseTo(frameAspect(arrangement));
      for (const probe of probes) {
        const inFrame = projectPoint(frameView, probe);
        const onStage = projectPoint(view, probe);

        expect(onStage.x).toBeCloseTo(box.left + inFrame.x * box.width, 10);
        expect(onStage.y).toBeCloseTo(box.top + inFrame.y * box.height, 10);
      }
    }
  });

  it("holds every island and every name inside the frame's margins", () => {
    for (const slot of arrangements[arrangement].slots) {
      const box = islandBox(arrangement, slot);

      expect(box.left).toBeGreaterThanOrEqual(FRAME_MARGIN);
      expect(box.right).toBeLessThanOrEqual(1 - FRAME_MARGIN);
      expect(box.top).toBeGreaterThanOrEqual(FRAME_MARGIN);
      expect(box.bottom).toBeLessThanOrEqual(1 - FRAME_MARGIN);
    }
    for (const place of namePlaces(arrangement)) {
      expect(place.top + NAME_ROW.height).toBeLessThanOrEqual(1 - FRAME_MARGIN);
    }
  });

  it("hangs each name below its island, with a leader line up to the root's tip", () => {
    const places = namePlaces(arrangement);
    for (const slot of arrangements[arrangement].slots) {
      const place = places[slot.index];
      const view = frameCamera(arrangement);
      // Whichever way the island has turned and however it has bobbed, it stays above the name.
      for (const yaw of [0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6]) {
        for (const bob of [-BOB_HEIGHT, BOB_HEIGHT]) {
          const transform = slotTransform(slot, 0, yaw);
          const [x, y, z] = transform.position ?? [0, 0, 0];
          const mesh = placeMesh(meshAt(bareIsland(slot.id, "still"), 0), [
            { ...transform, position: [x, y + bob, z] },
          ]);
          let lowest = 0;
          for (let index = 1; index < mesh.positions.length; index += 3) {
            const corner: Vec3 = [
              mesh.positions[index - 1] ?? 0,
              mesh.positions[index] ?? 0,
              mesh.positions[index + 1] ?? 0,
            ];
            lowest = Math.max(lowest, projectPoint(view, corner).y);
          }

          expect(lowest).toBeLessThan(place.top);
        }
      }
      expect(place.tip).toBeLessThan(place.top);
    }
  });
});

describe("the arc's names", () => {
  it("stand in four equal columns", () => {
    const xs = namePlaces("arc").map(({ x }) => x);

    xs.forEach((x, index) => {
      expect(x).toBeCloseTo(0.2 + index * 0.2, 2);
    });
  });

  it("share one row", () => {
    expect(new Set(namePlaces("arc").map(({ top }) => top)).size).toBe(1);
  });

  it("sit under islands that never overlap", () => {
    const boxes = arrangements.arc.slots.map((slot) => islandBox("arc", slot));
    for (const [index, box] of boxes.slice(1).entries()) {
      expect(box.left).toBeGreaterThan(boxes[index]?.right ?? 1);
    }
  });
});

describe("the grid's names", () => {
  const places = namePlaces("grid");

  it("stand in two columns, the same for both rows", () => {
    for (const row of [places.slice(0, 2), places.slice(2)]) {
      expect(row[0]?.x).toBeCloseTo(0.27, 2);
      expect(row[1]?.x).toBeCloseTo(0.73, 2);
    }
  });

  it("fit the back pair's names between the rows", () => {
    const back = places[0];
    const frontTop = Math.min(
      ...arrangements.grid.slots.slice(2).map((slot) => islandBox("grid", slot).top),
    );

    expect(back.top + NAME_ROW.height).toBeLessThanOrEqual(frontTop);
  });
});

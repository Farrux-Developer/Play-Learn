// Where the islands' labels belong. The illustration places them with this module on the server,
// and the 3D scene moves them with it in the browser.
import { type PerspectiveCamera, Vector3 } from "three";
import type { DirectionId } from "@/lib/content";
import { createRestingCamera, stageFraction } from "@/lib/hero/camera";
import { islandLayouts, LABEL_HEIGHT } from "@/lib/hero/layout";
import { islandPose } from "@/lib/hero/motion";

// Made on first use: creating it while the module loads would upset prerendering.
let resting: PerspectiveCamera | undefined;
const restingCamera = () => (resting ??= createRestingCamera());

// The point above an island where its label sits, after `seconds` of motion.
function labelPoint(id: DirectionId, seconds: number) {
  const layout = islandLayouts[id];
  const [x, y, z] = layout.position;

  return new Vector3(x, y + islandPose(layout, seconds).y + LABEL_HEIGHT, z);
}

// Where the label rests, as fractions of the stage.
export function labelAnchor(id: DirectionId) {
  return stageFraction(labelPoint(id, 0), restingCamera());
}

// How far, in pixels, a label has moved from its resting place on a stage of the given size, as
// `camera` (posed like the scene's, and framing exactly the stage) now sees it.
export function labelShift(
  id: DirectionId,
  seconds: number,
  camera: PerspectiveCamera,
  stage: { width: number; height: number },
) {
  const now = stageFraction(labelPoint(id, seconds), camera);
  const rest = labelAnchor(id);

  return { x: (now.x - rest.x) * stage.width, y: (now.y - rest.y) * stage.height };
}

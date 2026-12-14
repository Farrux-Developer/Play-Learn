// Where the games' camera shows a point of the world, as plain numbers: a game's still picture is
// drawn through it, so that the 3D scene takes the picture's place without a jump. It is the
// orthographic camera of components/three/kit/camera-rig.tsx at rest.
import { type Framing, type Vec3, cameraPosition, poseOf, restOf } from "@/lib/scene-kit/camera";

export type Spot2 = { x: number; y: number };

// The projection of a framing onto a picture `width` by `height` units wide.
export function projector(framing: Framing, width: number, height: number) {
  const pose = poseOf(framing, restOf(framing));
  const eye = cameraPosition(pose, "orthographic");
  const [tx, ty, tz] = pose.target;
  const away = [eye[0] - tx, eye[1] - ty, eye[2] - tz] as const;
  const far = Math.hypot(...away);
  const [bx, by, bz] = [away[0] / far, away[1] / far, away[2] / far];
  // The camera's right and up, from the world's up and the way it looks.
  const flat = Math.hypot(bx, bz);
  const right: Vec3 = [bz / flat, 0, -bx / flat];
  const up: Vec3 = [by * right[2], bz * right[0] - bx * right[2], -by * right[0]];
  const scale = (width / pose.viewWidth) * pose.zoom;

  return {
    scale,
    at: (x: number, y: number, z: number): Spot2 => {
      const [dx, dy, dz] = [x - tx, y - ty, z - tz];

      return {
        x: width / 2 + (dx * right[0] + dy * right[1] + dz * right[2]) * scale,
        y: height / 2 - (dx * up[0] + dy * up[1] + dz * up[2]) * scale,
      };
    },
  };
}

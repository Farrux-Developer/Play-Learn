// Areas for checking the still's outlines: what a face's loops enclose, and what the triangles it
// was joined from cover. The two must agree, or the SVG path would paint the wrong shape.
import type { Face } from "@/lib/landmarks/faces";
import { areaNormal, type Mesh, triangleAt } from "@/lib/landmarks/mesh";
import { add, cross, dot, length, type Vec3 } from "@/lib/landmarks/vec";

// The area a face's outline encloses, seen along its normal: a hole, wound the other way,
// counts against it.
export function outlineArea(face: Face): number {
  return face.loops.reduce((total, loop) => {
    let sum: Vec3 = [0, 0, 0];
    loop.forEach((point, index) => {
      sum = add(sum, cross(point, loop[(index + 1) % loop.length] ?? point));
    });

    return total + dot(sum, face.normal) / 2;
  }, 0);
}

// The area of the triangles a face was joined from.
export const trianglesArea = (mesh: Mesh, face: Face) =>
  face.triangles.reduce((sum, index) => sum + length(areaNormal(triangleAt(mesh, index))) / 2, 0);

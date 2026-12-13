// The solids the landmarks are carved from. Each returns a closed mesh whose faces look outward,
// centred on the vertical axis unless it says otherwise, so a builder only places and paints them.
import type { RGB } from "@/lib/landmarks/colour";
import { type Mesh, MeshBuilder } from "@/lib/landmarks/mesh";
import { add, cross, dot, normalize, scale, sub, type Vec2, type Vec3 } from "@/lib/landmarks/vec";

// Which way a face looks, for painting: the top and bottom of a solid, its front and back (for
// an extruded slab), and the rest.
export type Surface = "top" | "bottom" | "side" | "front" | "back";

// One colour, or a colour per face: by surface, by segment around (or along) the solid, and by
// row of its profile.
export type Paint = RGB | ((surface: Surface, segment: number, row: number) => RGB);

const paintOf = (paint: Paint, surface: Surface, segment: number, row: number): RGB =>
  typeof paint === "function" ? paint(surface, segment, row) : paint;

const UP: Vec3 = [0, 1, 0];
const DOWN: Vec3 = [0, -1, 0];

function surfaceOf(normal: Vec3): Surface {
  if (normal[1] > 0.7) return "top";
  if (normal[1] < -0.7) return "bottom";

  return "side";
}

const TAU = Math.PI * 2;

// The corners of a regular polygon in the ground plane, as (x, z), counter-clockwise from above
// the way the angle grows; `perSide` splits each side into equal straight pieces, so a course of
// bricks can be painted brick by brick and still have flat sides.
export function polygon(sides: number, radius: number, phase = 0, perSide = 1): Vec2[] {
  const corners = Array.from({ length: sides }, (_, index): Vec2 => {
    const angle = phase + (index / sides) * TAU;

    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });

  return corners.flatMap((from, index) => {
    const to = corners[(index + 1) % sides] ?? from;

    return Array.from({ length: perSide }, (_, step): Vec2 => {
      const t = step / perSide;

      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    });
  });
}

// A ring of points round the vertical axis at height y, from an outline in (x, z).
export const ringAt = (outline: readonly Vec2[], y: number, factor = 1): Vec3[] =>
  outline.map(([x, z]): Vec3 => [x * factor, y, z * factor]);

const meanRadius = (ring: readonly Vec3[]) =>
  ring.reduce((sum, [x, , z]) => sum + Math.hypot(x, z), 0) / Math.max(1, ring.length);

const meanY = (ring: readonly Vec3[]) =>
  ring.reduce((sum, [, y]) => sum + y, 0) / Math.max(1, ring.length);

// Which way is out for a face between two profile points round the vertical axis: the profile
// runs from the bottom to the top with the solid on its axis side, so out is its tangent turned
// clockwise.
function profileOutward(
  from: { r: number; y: number },
  to: { r: number; y: number },
  at: Vec3,
): Vec3 {
  const radial = normalize([at[0], 0, at[2]]);

  return add(scale(radial, to.y - from.y), scale(UP, -(to.r - from.r)));
}

// Joins rings of equal length that stand one above another round the vertical axis, from the
// bottom up, closing the ends onto apex points. Row -1 is the bottom cap, row k the band between
// ring k and ring k + 1, and row (rings - 1) the top cap.
export function loft(
  rings: readonly (readonly Vec3[])[],
  paint: Paint,
  ends: { bottom?: Vec3; top?: Vec3 } = {},
): Mesh {
  const builder = new MeshBuilder();
  const centroid = (points: readonly Vec3[]) =>
    scale(
      points.reduce<Vec3>((sum, point) => add(sum, point), [0, 0, 0]),
      1 / points.length,
    );
  const profile = (ring: readonly Vec3[]) => ({ r: meanRadius(ring), y: meanY(ring) });

  const fan = (apex: Vec3, ring: readonly Vec3[], row: number, below: boolean) => {
    const apexProfile = { r: 0, y: apex[1] };
    for (let segment = 0; segment < ring.length; segment += 1) {
      const [a, b] = [ring[segment], ring[(segment + 1) % ring.length]];
      const mid = centroid([apex, a, b]);
      const outward = below
        ? profileOutward(apexProfile, profile(ring), mid)
        : profileOutward(profile(ring), apexProfile, mid);
      builder.facing(
        apex,
        a,
        b,
        outward,
        paintOf(paint, surfaceOf(normalize(outward)), segment, row),
      );
    }
  };

  const [first] = rings;
  const last = rings[rings.length - 1];
  if (ends.bottom && rings.length > 0) fan(ends.bottom, first, -1, true);
  for (let row = 0; row + 1 < rings.length; row += 1) {
    const [lower, upper] = [rings[row] ?? [], rings[row + 1] ?? []];
    for (let segment = 0; segment < lower.length; segment += 1) {
      const next = (segment + 1) % lower.length;
      const [a, b, c, d] = [lower[segment], lower[next], upper[next], upper[segment]];
      const outward = profileOutward(profile(lower), profile(upper), centroid([a, b, c, d]));
      const color = paintOf(paint, surfaceOf(normalize(outward)), segment, row);
      builder.quad(a, b, c, d, outward, color);
    }
  }
  if (ends.top && rings.length > 0) fan(ends.top, last, rings.length - 1, false);

  return builder.build();
}

export type LatheOptions = {
  readonly paint: Paint;
  // Where the first segment starts, in radians round the axis.
  readonly phase?: number;
  // Each segment's radius is multiplied by this: ribs, flutes, or a jittered rock.
  readonly radial?: (segment: number) => number;
};

// A solid turned round the vertical axis from a profile of (radius, height) points, listed from
// the bottom up. A point of radius 0 at either end closes the solid there.
export function lathe(profile: readonly Vec2[], segments: number, options: LatheOptions): Mesh {
  const { paint, phase = 0, radial = () => 1 } = options;
  const [first] = profile;
  const last = profile[profile.length - 1];
  const closesBottom = profile.length > 0 && first[0] === 0;
  const closesTop = profile.length > 1 && last[0] === 0;
  const body = profile.slice(closesBottom ? 1 : 0, closesTop ? -1 : undefined);
  const rings = body.map(([radius, y]) =>
    Array.from({ length: segments }, (_, segment): Vec3 => {
      const angle = phase + (segment / segments) * TAU;
      const reach = radius * radial(segment);

      return [Math.cos(angle) * reach, y, Math.sin(angle) * reach];
    }),
  );

  return loft(rings, paint, {
    bottom: closesBottom ? [0, first[1], 0] : undefined,
    top: closesTop ? [0, last[1], 0] : undefined,
  });
}

// A closed outline in the (radius, height) plane, counter-clockwise, turned right round the axis:
// a ring, a band, a torus. Row k is the face swept by the outline's edge k.
function revolve(outline: readonly Vec2[], segments: number, paint: Paint, phase = 0): Mesh {
  const builder = new MeshBuilder();
  const at = ([radius, y]: Vec2, segment: number): Vec3 => {
    const angle = phase + (segment / segments) * TAU;

    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  };
  for (let edge = 0; edge < outline.length; edge += 1) {
    const [from, to] = [outline[edge], outline[(edge + 1) % outline.length]];
    for (let segment = 0; segment < segments; segment += 1) {
      const [a, b, c, d] = [
        at(from, segment),
        at(from, segment + 1),
        at(to, segment + 1),
        at(to, segment),
      ];
      const mid = scale(add(add(a, b), add(c, d)), 0.25);
      const outward = profileOutward({ r: from[0], y: from[1] }, { r: to[0], y: to[1] }, mid);
      builder.quad(
        a,
        b,
        c,
        d,
        outward,
        paintOf(paint, surfaceOf(normalize(outward)), segment, edge),
      );
    }
  }

  return builder.build();
}

// A cylinder (or a frustum, with `radiusTop`) standing on y = 0.
export function cylinder(
  radius: number,
  height: number,
  segments: number,
  paint: Paint,
  options: { radiusTop?: number; phase?: number } = {},
): Mesh {
  const top = options.radiusTop ?? radius;

  return lathe(
    [
      [0, 0],
      [radius, 0],
      [top, height],
      [0, height],
    ],
    segments,
    { paint, phase: options.phase },
  );
}

export function cone(radius: number, height: number, segments: number, paint: Paint, phase = 0) {
  return lathe(
    [
      [0, 0],
      [radius, 0],
      [0, height],
    ],
    segments,
    { paint, phase },
  );
}

// A low-poly ball centred on the origin: `around` segments, `down` rows from pole to pole.
export function ball(radius: number, around: number, down: number, paint: Paint, phase = 0): Mesh {
  const profile = Array.from({ length: down + 1 }, (_, row): Vec2 => {
    const angle = -Math.PI / 2 + (row / down) * Math.PI;

    return [row === 0 || row === down ? 0 : Math.cos(angle) * radius, Math.sin(angle) * radius];
  });

  return lathe(profile, around, { paint, phase });
}

export type DomeOptions = {
  readonly radius: number;
  readonly height: number;
  // How far the dome swells beyond its base at its widest, as a fraction of the radius: 0 for a
  // plain dome, 0.15 for the Timurid melon dome that overhangs its drum.
  readonly swell?: number;
  // Ribs round the dome; each is a crest and a groove. 0 for a smooth dome.
  readonly ribs?: number;
  // How deep a groove sits below the crests, as a fraction of the radius.
  readonly ribDepth?: number;
  // Rows from the base to the crown.
  readonly rows: number;
  // Segments round a smooth dome; a ribbed one has two per rib.
  readonly segments?: number;
  readonly paint: Paint;
  readonly phase?: number;
};

// A dome standing on y = 0 and closing to a point at its crown: swelling out, then drawing in
// to a slight point, as the domes of Samarkand do.
export function dome(options: DomeOptions): Mesh {
  const { radius, height, swell = 0, ribs = 0, ribDepth = 0.08, rows, paint, phase } = options;
  const profile: Vec2[] = [[0, 0]];
  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    const reach =
      row === rows
        ? 0
        : radius * Math.cos(t * (Math.PI / 2)) ** 0.9 * (1 + swell * Math.sin(t * Math.PI));
    profile.push([reach, height * Math.sin(t * (Math.PI / 2)) ** 1.15]);
  }

  return lathe(profile, ribs > 0 ? ribs * 2 : (options.segments ?? 12), {
    paint,
    phase,
    radial: ribs > 0 ? (segment) => (segment % 2 === 0 ? 1 : 1 - ribDepth) : undefined,
  });
}

// Tiers that step outward as they rise, each a band and then a ledge: muqarnas-like corbels,
// a stepped plinth turned upside down, the strata of a cliff. Listed from the bottom up.
export function stepped(
  tiers: readonly { readonly radius: number; readonly height: number }[],
  segments: number,
  paint: Paint,
  phase = 0,
): Mesh {
  const profile: Vec2[] = [[0, 0]];
  let y = 0;
  for (const { radius, height } of tiers) {
    profile.push([radius, y]);
    y += height;
    profile.push([radius, y]);
  }
  profile.push([0, y]);

  return lathe(profile, segments, { paint, phase });
}

// A ring lying flat round the vertical axis with a rectangular section `width` across and
// `height` tall: the rete, a drum's cornice, an armillary band.
export function ring(
  radius: number,
  width: number,
  height: number,
  segments: number,
  paint: Paint,
  phase = 0,
): Mesh {
  const [inner, outer] = [radius - width / 2, radius + width / 2];

  return revolve(
    [
      [inner, -height / 2],
      [outer, -height / 2],
      [outer, height / 2],
      [inner, height / 2],
    ],
    segments,
    paint,
    phase,
  );
}

// A torus lying flat round the vertical axis, with a polygonal tube of `sides` faces.
export function torus(
  radius: number,
  tube: number,
  segments: number,
  sides: number,
  paint: Paint,
): Mesh {
  const outline = Array.from({ length: sides }, (_, index): Vec2 => {
    const angle = -Math.PI / 2 + (index / sides) * TAU;

    return [radius + Math.cos(angle) * tube, Math.sin(angle) * tube];
  });

  return revolve(outline, segments, paint);
}

// A box centred on the origin.
export function box(size: Vec3, paint: Paint): Mesh {
  const [x, y, z] = scale(size, 0.5);

  return prism(
    [
      [-x, -z],
      [x, -z],
      [x, z],
      [-x, z],
    ],
    -y,
    y,
    paint,
  );
}

const centreOf = (outline: readonly Vec2[]): Vec2 => {
  const [sx, sy] = outline.reduce<[number, number]>(([a, b], [x, y]) => [a + x, b + y], [0, 0]);

  return [sx / outline.length, sy / outline.length];
};

// A convex outline in the ground plane, (x, z), stood up from `bottom` to `top`.
export function prism(outline: readonly Vec2[], bottom: number, top: number, paint: Paint): Mesh {
  const builder = new MeshBuilder();
  const [cx, cz] = centreOf(outline);
  const lower = outline.map(([x, z]): Vec3 => [x, bottom, z]);
  const upper = outline.map(([x, z]): Vec3 => [x, top, z]);
  builder.polygon(upper, UP, paintOf(paint, "top", 0, 0));
  builder.polygon(lower, DOWN, paintOf(paint, "bottom", 0, 0));
  for (let side = 0; side < outline.length; side += 1) {
    const next = (side + 1) % outline.length;
    const [a, b, c, d] = [lower[side], lower[next], upper[next], upper[side]];
    const mid = scale(add(a, c), 0.5);
    builder.quad(a, b, c, d, [mid[0] - cx, 0, mid[2] - cz], paintOf(paint, "side", side, 0));
  }

  return builder.build();
}

// A convex outline in the (x, y) plane given a depth along z, centred on z = 0: a wall, a
// portal's panel, an arch.
export function extrude(outline: readonly Vec2[], depth: number, paint: Paint): Mesh {
  const builder = new MeshBuilder();
  const [cx, cy] = centreOf(outline);
  const front = outline.map(([x, y]): Vec3 => [x, y, depth / 2]);
  const back = outline.map(([x, y]): Vec3 => [x, y, -depth / 2]);
  builder.polygon(front, [0, 0, 1], paintOf(paint, "front", 0, 0));
  builder.polygon(back, [0, 0, -1], paintOf(paint, "back", 0, 0));
  for (let side = 0; side < outline.length; side += 1) {
    const next = (side + 1) % outline.length;
    const [a, b, c, d] = [front[side], front[next], back[next], back[side]];
    const mid = scale(add(a, c), 0.5);
    const outward: Vec3 = [mid[0] - cx, mid[1] - cy, 0];
    builder.quad(a, b, c, d, outward, paintOf(paint, surfaceOf(normalize(outward)), side, 0));
  }

  return builder.build();
}

// The outline of a two-centred pointed arch, `width` across, with straight jambs up to
// `spring` and its point `rise` above that; counter-clockwise from the bottom left. With a rise
// over half the width the arch is pointed, as the iwans of Bukhara and Samarkand are.
export function pointedArch(width: number, spring: number, rise: number, steps = 3): Vec2[] {
  const half = width / 2;
  // The centre of the right-hand arc, on the springing line, left of the right jamb.
  const centre = (half * half - rise * rise) / width;
  const radius = half - centre;
  const sweep = Math.atan2(rise, -centre);
  const right = Array.from({ length: steps }, (_, step): Vec2 => {
    const angle = (step / steps) * sweep;

    return [centre + Math.cos(angle) * radius, spring + Math.sin(angle) * radius];
  });
  const left = right.map(([x, y]): Vec2 => [-x, y]).reverse();

  return [[-half, 0], [half, 0], ...right, [0, spring + rise], ...left];
}

// A rod of `sides` faces from one point to another: a strut, a spoke, a gilt rod of the tree.
export function rod(from: Vec3, to: Vec3, radius: number, sides: number, paint: Paint): Mesh {
  const builder = new MeshBuilder();
  const axis = normalize(sub(to, from));
  const helper: Vec3 = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = normalize(cross(axis, helper));
  const v = cross(u, axis);
  const around = (centre: Vec3) =>
    Array.from({ length: sides }, (_, index) => {
      const angle = (index / sides) * TAU + Math.PI / sides;

      return add(
        centre,
        add(scale(u, Math.cos(angle) * radius), scale(v, Math.sin(angle) * radius)),
      );
    });
  const [start, end] = [around(from), around(to)];
  builder.polygon(end, axis, paintOf(paint, "top", 0, 0));
  builder.polygon(start, scale(axis, -1), paintOf(paint, "bottom", 0, 0));
  for (let side = 0; side < sides; side += 1) {
    const next = (side + 1) % sides;
    const [a, b, c, d] = [start[side], start[next], end[next], end[side]];
    const mid = scale(add(a, c), 0.5);
    const outward = sub(mid, add(from, scale(axis, dot(sub(mid, from), axis))));
    builder.quad(a, b, c, d, outward, paintOf(paint, "side", side, 0));
  }

  return builder.build();
}

// An octahedron: the smallest solid that reads as a jewel or a node, eight faces.
export function gem(radius: number, paint: Paint, height = radius): Mesh {
  const builder = new MeshBuilder();
  const top: Vec3 = [0, height, 0];
  const bottom: Vec3 = [0, -height, 0];
  const waist = polygon(4, radius).map(([x, z]): Vec3 => [x, 0, z]);
  for (let side = 0; side < 4; side += 1) {
    const [a, b] = [waist[side], waist[(side + 1) % 4]];
    const mid = scale(add(a, b), 0.5);
    builder.facing(top, a, b, add(mid, [0, height / 2, 0]), paintOf(paint, "top", side, 0));
    builder.facing(bottom, a, b, add(mid, [0, -height / 2, 0]), paintOf(paint, "bottom", side, 0));
  }

  return builder.build();
}

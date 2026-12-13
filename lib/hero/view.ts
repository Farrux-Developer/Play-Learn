// The hero's camera, as plain numbers: a narrow perspective (fov 24°) some way above the
// islands, so they read as miniatures. It never follows the pointer. This module imports no
// Three.js code, so Client Components (the names, the stage) may import it.
//
// Each arrangement has a frame: the box, of a fixed shape, that holds the four islands and their
// names. The stage shows the frame whole and centred, as SVG's "xMidYMid meet" would: a stage
// wider than the frame shows it at its full height with the field exactly 24° tall; a narrower
// one shows it at its full width, the field opening to match. So the still (drawn in the frame),
// the names (placed in shares of the frame) and the scene (`heroCamera`) agree at every shape.
import { islandColors, palette } from "@/lib/design-tokens";
import { type Arrangement, arrangements, nameAnchor, type Slot } from "@/lib/hero/layout";
import { BOB_HEIGHT } from "@/lib/hero/motion";
import { hexToRgb, type RGB, toLinear } from "@/lib/landmarks/colour";
import { ISLAND } from "@/lib/landmarks/strata";
import { lanternGlowAt, TOON_STEPS, toonTintAt } from "@/lib/scene-kit/look";
import { blendLook } from "@/lib/theme/atmosphere";
import { type HourLight, NOON, turned } from "@/lib/theme/daylight";
import { add, cross, dot, normalize, sub, type Vec3 } from "@/lib/landmarks/vec";

export const HERO_CAMERA = { fov: 24, near: 1, far: 120 } as const;

// Per arrangement: how far the camera stands from the point it looks at, how many degrees above the
// islands, that point, and the frame's shape (its width over its height).
const VIEWS: Record<
  Arrangement,
  { distance: number; elevation: number; target: Vec3; aspect: number }
> = {
  wide: { distance: 17.6, elevation: 15, target: [0, -0.7, 0.2], aspect: 1.9 },
  tall: { distance: 22.6, elevation: 38, target: [0, -0.5, 0.2], aspect: 0.9 },
};

export const frameAspect = (arrangement: Arrangement) => VIEWS[arrangement].aspect;

// What the frame keeps clear inside each of its edges, as a share of its width or height.
export const FRAME_MARGIN = 0.01;

export type HeroCamera = {
  // Vertical field of view in degrees, as PerspectiveCamera takes it.
  readonly fov: number;
  readonly aspect: number;
  readonly near: number;
  readonly far: number;
  readonly position: Vec3;
  readonly target: Vec3;
};

const radians = (degrees: number) => (degrees * Math.PI) / 180;

function eyeOf(arrangement: Arrangement): Vec3 {
  const { distance, target, elevation: degrees } = VIEWS[arrangement];
  const elevation = radians(degrees);

  return add(target, [0, Math.sin(elevation) * distance, Math.cos(elevation) * distance]);
}

// The camera's position, for culling the faces the still does not see: the same at every shape.
export const heroEye = (arrangement: Arrangement): Vec3 => eyeOf(arrangement);

// Where `point` appears to `camera`, as shares of its view from the top left corner, and how far
// in front of the camera it lies.
export function projectPoint(camera: HeroCamera, point: Vec3) {
  const forward = normalize(sub(camera.target, camera.position));
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const offset = sub(point, camera.position);
  const depth = dot(offset, forward);
  const tangent = Math.tan(radians(camera.fov) / 2);

  return {
    x: 0.5 + dot(offset, right) / (depth * tangent * camera.aspect) / 2,
    y: 0.5 - dot(offset, up) / (depth * tangent) / 2,
    depth,
  };
}

const usableAspect = (arrangement: Arrangement, aspect: number) =>
  Number.isFinite(aspect) && aspect > 0 ? aspect : VIEWS[arrangement].aspect;

export type StageBox = { left: number; top: number; width: number; height: number };

// Where the frame sits on a stage of `aspect`, in shares of the stage.
export function frameIn(arrangement: Arrangement, aspect: number): StageBox {
  const shape = usableAspect(arrangement, aspect);
  const frame = VIEWS[arrangement].aspect;
  if (shape >= frame) {
    const width = frame / shape;

    return { left: (1 - width) / 2, top: 0, width, height: 1 };
  }
  const height = shape / frame;

  return { left: 0, top: (1 - height) / 2, width: 1, height };
}

// The camera for a stage of `aspect` (its width over its height) set out as `arrangement`. Only
// the field of view changes with the shape, which scales the picture about its centre.
export function heroCamera(arrangement: Arrangement, aspect: number): HeroCamera {
  const shape = usableAspect(arrangement, aspect);
  const { height } = frameIn(arrangement, shape);
  const tangent = Math.tan(radians(HERO_CAMERA.fov) / 2) / height;

  return {
    fov: (2 * Math.atan(tangent) * 180) / Math.PI,
    aspect: shape,
    near: HERO_CAMERA.near,
    far: HERO_CAMERA.far,
    position: eyeOf(arrangement),
    target: VIEWS[arrangement].target,
  };
}

// The camera that sees exactly the frame.
export const frameCamera = (arrangement: Arrangement) =>
  heroCamera(arrangement, VIEWS[arrangement].aspect);

// Points round the space an island may fill as it turns and bobs: its top's circle raised by the
// room a landmark may take, and lowered to the root's tip.
function islandHull(slot: Slot): Vec3[] {
  const levels = [ISLAND.height + BOB_HEIGHT, -ISLAND.depth - BOB_HEIGHT];

  return levels.flatMap((y) =>
    Array.from({ length: 24 }, (_, step): Vec3 => {
      const angle = (step / 24) * Math.PI * 2;

      return add(slot.position, [
        Math.cos(angle) * ISLAND.radius,
        y,
        Math.sin(angle) * ISLAND.radius,
      ]);
    }),
  );
}

export type FrameBox = { left: number; right: number; top: number; bottom: number };

// The box an island may fill as it turns and bobs, in shares of its arrangement's frame.
export function islandBox(arrangement: Arrangement, slot: Slot): FrameBox {
  const camera = frameCamera(arrangement);
  const points = islandHull(slot).map((point) => projectPoint(camera, point));

  return {
    left: Math.min(...points.map(({ x }) => x)),
    right: Math.max(...points.map(({ x }) => x)),
    top: Math.min(...points.map(({ y }) => y)),
    bottom: Math.max(...points.map(({ y }) => y)),
  };
}

export type NamePlace = {
  readonly id: Slot["id"];
  // The centre of the name, as a share of the frame's width.
  readonly x: number;
  // Where the name starts, as a share of the frame's height.
  readonly top: number;
};

// A name starts this far below its island's root tip, and is at most this tall, in shares of the
// frame's height.
export const NAME_GAP = 0.024;
export const NAME_HEIGHT = 0.12;

// Where each island's name sits in its arrangement's frame at rest: just below its own root. Once
// the carousel turns, the scene moves the names with their islands (lib/hero/carousel.ts).
export function namePlaces(arrangement: Arrangement): NamePlace[] {
  const camera = frameCamera(arrangement);

  return arrangements[arrangement].slots.map((slot) => {
    const tip = projectPoint(camera, nameAnchor(slot));

    return { id: slot.id, x: tip.x, top: tip.y + NAME_GAP };
  });
}

// A box on the page, in CSS pixels from the viewport's top left corner.
export type PageBox = { left: number; top: number; width: number; height: number };

// The arguments for `PerspectiveCamera.setViewOffset` that make a canvas show the stage's view
// exactly over the stage, whether the canvas is the stage or larger than it: the camera is set up
// for the stage's shape, and the canvas is a window onto that view.
export function stageViewOffset(canvas: PageBox, stage: PageBox) {
  return {
    fullWidth: stage.width,
    fullHeight: stage.height,
    x: canvas.left - stage.left,
    y: canvas.top - stage.top,
    width: canvas.width,
    height: canvas.height,
  };
}

// ---------------------------------------------------------------------------------------------
// The hero's light, as plain numbers: a hemisphere light (the sky's colour from above, a bounce
// from below) and one key light, both following the Koshin looks of lib/theme/atmosphere.ts, on
// the shared three-step toon ramp (lib/scene-kit/look.ts). The scene sets its lights from
// `heroLights`; the still can shade a face with `heroShade` and match it.

export const HERO_LIGHT = {
  // Intensities at the night's scale: a face toward both lights shows about its own colour.
  hemisphere: 1.4,
  key: 1.8,
  // What the undersides catch: a lapis bounce at night, the ganch and sand's warmth by day.
  ground: { night: islandColors.ai.rock, day: palette.wood },
  // Where the key light comes from: high and to the right at night, a low golden sun by day.
  from: { night: [4, 7, 5], day: [7, 3, 3.5] },
} as const satisfies {
  hemisphere: number;
  key: number;
  ground: Record<"night" | "day", string>;
  from: Record<"night" | "day", Vec3>;
};

// A lantern (a window, a node) at full glow adds its own colour this many times over, on top of
// the light it gets, times the kit's lantern glow (lib/scene-kit/look.ts, lanternGlowAt); unlit,
// it is darkened to `unlit` of its colour, so that one coming on reads.
export const HERO_LANTERN = { strength: 0.35, unlit: 0.45 } as const;

const linearOf = (hex: string) => toLinear(hexToRgb(hex));

const mixRgb = (from: RGB, to: RGB, t: number): RGB => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
  from[2] + (to[2] - from[2]) * t,
];

type HeroLights = {
  // Colours in linear light, already multiplied by their intensity.
  readonly sky: RGB;
  readonly ground: RGB;
  readonly key: RGB;
  // Toward the key light, from the origin it shines at.
  readonly from: Vec3;
};

// The lights at `day` (0 the night, 1 the day), at the visitor's hour: noon, unless a scene says.
export function heroLights(day: number, hour: HourLight = NOON): HeroLights {
  const t = Math.min(1, Math.max(0, day));
  const look = blendLook(t);
  const times = (rgb: RGB, k: number, by: HourLight["key"] = NOON.key): RGB => [
    rgb[0] * k * by[0],
    rgb[1] * k * by[1],
    rgb[2] * k * by[2],
  ];
  const hemisphere = HERO_LIGHT.hemisphere * look.ambient.scale;

  return {
    sky: times(linearOf(look.ambient.color), hemisphere, hour.sky),
    ground: times(
      mixRgb(linearOf(HERO_LIGHT.ground.night), linearOf(HERO_LIGHT.ground.day), t),
      hemisphere,
    ),
    key: times(linearOf(look.sun.color), HERO_LIGHT.key * look.sun.scale, hour.key),
    from: turned(mixRgb(HERO_LIGHT.from.night, HERO_LIGHT.from.day, t), hour.turn),
  };
}

// The step of the toon ramp a face gets from a light at `dotNL` (the cosine between its normal
// and the light), as three's toon shader reads a ramp of three texels with nearest filtering.
export function toonStep(dotNL: number): number {
  const texel = Math.min(TOON_STEPS.length - 1, Math.max(0, Math.floor((dotNL * 0.5 + 0.5) * 3)));

  return TOON_STEPS[texel] ?? 1;
}

// What a face of unit `normal` multiplies its linear colour by at `day`, per channel: the
// hemisphere's colour for its slope and the key light through the ramp, over π as three's Lambert
// term divides (lights are physically correct).
export function heroIrradiance(normal: Vec3, day: number): RGB {
  const lights = heroLights(day);
  const hemisphere = mixRgb(lights.ground, lights.sky, normal[1] * 0.5 + 0.5);
  const step = toonStep(dot(normal, normalize(lights.from)));

  return [0, 1, 2].map(
    (channel) => ((hemisphere[channel] ?? 0) + step * (lights.key[channel] ?? 0)) / Math.PI,
  ) as unknown as RGB;
}

const encode = (linear: number) => {
  const value = Math.min(1, Math.max(0, linear));

  return value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
};

// The sRGB colour the scene shows for a face painted `rgb` (sRGB) with unit `normal` at `day`:
// the day's toon tint toward white, the light, and for a lantern its glow (0 unlit, 1 full). No
// tone mapping, as the canvas is `flat`.
export function heroShade(rgb: RGB, normal: Vec3, day: number, glow?: number): RGB {
  const tinted = mixRgb(toLinear(rgb), [1, 1, 1], toonTintAt(day));
  const paint =
    glow === undefined
      ? tinted
      : mixRgb([0, 0, 0], tinted, HERO_LANTERN.unlit + (1 - HERO_LANTERN.unlit) * glow);
  const light = heroIrradiance(normal, day);
  const lantern = glow === undefined ? 0 : glow * HERO_LANTERN.strength * lanternGlowAt(day);

  return [0, 1, 2].map((channel) =>
    encode((paint[channel] ?? 0) * ((light[channel] ?? 0) + lantern)),
  ) as unknown as RGB;
}

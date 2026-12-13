// The games' one camera rig, without Three.js or React: where the camera stands, how a drag, the
// wheel, a pinch and the keys move it, and how it eases from one pose to another. The rig itself
// is components/three/kit/camera-rig.tsx; a game's still picture can project through the same
// numbers. The rules are docs/superpowers/specs/2026-12-11-redesign-design.md, section 5,
// "Camera": a three-quarter view at about 30°, a drag that orbits within ±30° of yaw (or quarter
// turns), zoom within the game's clamps, Q and E, + and -, and 0 on the keyboard.
import { astrolabe } from "@/lib/scene-kit/ease";

export type Vec3 = readonly [number, number, number];

export type Projection = "orthographic" | "perspective";

// What a game asks of the rig. Angles are in radians.
export type Framing = {
  // The point the camera looks at and turns round.
  target: Vec3;
  // How far the camera stands from the target at zoom 1, in the scene's units.
  distance: number;
  // The camera's height angle above the ground.
  elevation: number;
  // The turn the camera rests at, round the vertical axis, from +z toward +x.
  yaw: number;
  // "clamp" lets the learner turn the view up to `limit` either way from the rest; "quarter" turns
  // it in quarter turns only, all the way round (Warehouse-Server's yard).
  turn: { kind: "clamp"; limit: number } | { kind: "quarter" };
  // The least and the most zoom, as multiples of the rest's.
  zoom: { min: number; max: number };
  // For an orthographic camera: how much of the scene, in its units, spans the canvas's width at
  // zoom 1, so the view keeps its framing at every size of the canvas.
  viewWidth: number;
};

const DEGREE = Math.PI / 180;

// Three-quarter, as the section asks, unless the game says otherwise.
const DEFAULT_ELEVATION = 30 * DEGREE;
const DEFAULT_YAW = 45 * DEGREE;
const DEFAULT_LIMIT = 30 * DEGREE;
const DEFAULT_ZOOM = { min: 0.75, max: 1.75 } as const;

// One press of Q or E, outside quarter turns.
const YAW_STEP = 15 * DEGREE;
const QUARTER = Math.PI / 2;
// One press of + or -.
const ZOOM_STEP = 1.25;
// A drag across the whole width of the canvas turns the view this far.
const DRAG_TURN = Math.PI / 2;
// How much a pixel of the wheel zooms: a notch (100 px) is about 16%.
const WHEEL_RATE = 0.0015;

type FramingOptions = Pick<Framing, "target" | "distance"> &
  Partial<Omit<Framing, "target" | "distance">>;

// A framing with the section's defaults: 30° up, 45° round, ±30° of turn, and a view as wide as
// twice the distance.
export function frame(options: FramingOptions): Framing {
  return {
    elevation: DEFAULT_ELEVATION,
    yaw: DEFAULT_YAW,
    turn: { kind: "clamp", limit: DEFAULT_LIMIT },
    zoom: DEFAULT_ZOOM,
    viewWidth: options.distance * 2,
    ...options,
  };
}

// The framing whose rest is a camera at `position` looking at `target`: how an existing scene's
// fixed camera (Coder City's lib/games/city/view.ts) becomes the rig's.
export function framingFrom(
  position: Vec3,
  target: Vec3,
  options: Partial<Omit<Framing, "target" | "distance" | "elevation" | "yaw">> = {},
): Framing {
  const [x, y, z] = [position[0] - target[0], position[1] - target[1], position[2] - target[2]];
  const distance = Math.hypot(x, y, z);

  return frame({
    ...options,
    target,
    distance,
    elevation: Math.asin(y / distance),
    yaw: Math.atan2(x, z),
  });
}

// What the learner has done to the view: the turn, and the zoom as a multiple of the rest's.
export type RigState = { yaw: number; zoom: number };

export function restOf(framing: Framing): RigState {
  return { yaw: framing.yaw, zoom: 1 };
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

// The state brought inside the framing's limits.
export function clampRig(framing: Framing, state: RigState): RigState {
  const yaw =
    framing.turn.kind === "clamp"
      ? clamp(state.yaw, framing.yaw - framing.turn.limit, framing.yaw + framing.turn.limit)
      : state.yaw;

  return { yaw, zoom: clamp(state.zoom, framing.zoom.min, framing.zoom.max) };
}

// Where a turn comes to rest once the pointer lets go: on the nearest quarter for quarter turns,
// where it is otherwise.
export function settle(framing: Framing, state: RigState): RigState {
  if (framing.turn.kind === "clamp") return clampRig(framing, state);
  const quarters = Math.round((state.yaw - framing.yaw) / QUARTER);

  return clampRig(framing, { ...state, yaw: framing.yaw + quarters * QUARTER });
}

export type RigAction = "left" | "right" | "in" | "out" | "reset";

// The key the learner pressed on the focused canvas, as an action, or null. The physical key
// (`code`) is read first, so Q and E work on a Cyrillic layout too.
export function actionForKey({ key, code }: { key: string; code: string }): RigAction | null {
  switch (code) {
    case "KeyQ":
      return "left";
    case "KeyE":
      return "right";
    case "NumpadAdd":
      return "in";
    case "NumpadSubtract":
      return "out";
    case "Digit0":
    case "Numpad0":
      return "reset";
  }
  switch (key) {
    case "q":
    case "Q":
      return "left";
    case "e":
    case "E":
      return "right";
    case "+":
    case "=":
      return "in";
    case "-":
    case "_":
      return "out";
    case "0":
      return "reset";
    default:
      return null;
  }
}

// The state after one press: a step of turn (a quarter, for quarter turns, from where the last one
// settled) or of zoom, or back to the rest.
export function applyAction(framing: Framing, state: RigState, action: RigAction): RigState {
  const turn = framing.turn.kind === "quarter" ? QUARTER : YAW_STEP;
  const from = framing.turn.kind === "quarter" ? settle(framing, state) : state;
  switch (action) {
    case "left":
      return clampRig(framing, { ...from, yaw: from.yaw + turn });
    case "right":
      return clampRig(framing, { ...from, yaw: from.yaw - turn });
    case "in":
      return clampRig(framing, { ...state, zoom: state.zoom * ZOOM_STEP });
    case "out":
      return clampRig(framing, { ...state, zoom: state.zoom / ZOOM_STEP });
    case "reset":
      return restOf(framing);
  }
}

// The state while a pointer drags `dx` pixels across a canvas `width` pixels wide: the scene
// follows the pointer. Quarter turns move freely while dragging and settle on release.
export function dragYaw(framing: Framing, state: RigState, dx: number, width: number): RigState {
  const yaw = state.yaw - (dx / Math.max(1, width)) * DRAG_TURN;

  return framing.turn.kind === "quarter" ? { ...state, yaw } : clampRig(framing, { ...state, yaw });
}

// The state after the wheel moved `deltaY` pixels: down zooms out, up zooms in.
export function wheelZoom(framing: Framing, state: RigState, deltaY: number): RigState {
  return clampRig(framing, { ...state, zoom: state.zoom * Math.exp(-deltaY * WHEEL_RATE) });
}

// The state after two fingers moved apart to `ratio` times their distance.
export function pinchZoom(framing: Framing, state: RigState, ratio: number): RigState {
  return clampRig(framing, { ...state, zoom: state.zoom * ratio });
}

// What the camera shows: a framing and a state together, which is what eases from one to another
// (a turn, a zoom, a flight to another station).
export type Pose = {
  target: Vec3;
  distance: number;
  elevation: number;
  yaw: number;
  zoom: number;
  viewWidth: number;
};

export function poseOf(framing: Framing, state: RigState): Pose {
  return {
    target: framing.target,
    distance: framing.distance,
    elevation: framing.elevation,
    yaw: state.yaw,
    zoom: state.zoom,
    viewWidth: framing.viewWidth,
  };
}

const lerp = (from: number, to: number, t: number) => from * (1 - t) + to * t;

// The pose `t` (0 to 1) of the way from one to the other. Zoom moves by ratio, so zooming in and
// out again take the same time.
export function blendPose(from: Pose, to: Pose, t: number): Pose {
  return {
    target: [
      lerp(from.target[0], to.target[0], t),
      lerp(from.target[1], to.target[1], t),
      lerp(from.target[2], to.target[2], t),
    ],
    distance: lerp(from.distance, to.distance, t),
    elevation: lerp(from.elevation, to.elevation, t),
    yaw: lerp(from.yaw, to.yaw, t),
    zoom: from.zoom * (to.zoom / from.zoom) ** t,
    viewWidth: lerp(from.viewWidth, to.viewWidth, t),
  };
}

// Where the camera stands for a pose, turned `spin` further round the target (a success's circle).
// A perspective camera comes nearer to zoom; an orthographic one keeps its distance and zooms its
// lens (orthoZoom).
export function cameraPosition(pose: Pose, projection: Projection, spin = 0): Vec3 {
  const reach = projection === "perspective" ? pose.distance / pose.zoom : pose.distance;
  const yaw = pose.yaw + spin;
  const ground = Math.cos(pose.elevation) * reach;

  return [
    pose.target[0] + Math.sin(yaw) * ground,
    pose.target[1] + Math.sin(pose.elevation) * reach,
    pose.target[2] + Math.cos(yaw) * ground,
  ];
}

// An orthographic camera's `zoom` for a canvas `width` pixels wide: the pose's view width fills it.
export function orthoZoom(pose: Pose, width: number): number {
  return (width / pose.viewWidth) * pose.zoom;
}

// A move from one pose to another, started at `start` seconds and lasting `seconds` (0 jumps).
export type Move = { from: Pose; to: Pose; start: number; seconds: number };

// Where a move is at `now`, on the astrolabe curve, and whether it is over.
export function poseAt(move: Move, now: number): { pose: Pose; done: boolean } {
  const t = move.seconds <= 0 ? 1 : (now - move.start) / move.seconds;
  if (t >= 1) return { pose: move.to, done: true };

  return { pose: blendPose(move.from, move.to, astrolabe(t)), done: false };
}

// The turn of a success's circle round the target, started at `start` and lasting `seconds`: from
// 0 to a whole turn on the astrolabe curve, then 0 again.
export function spinAt(
  start: number,
  now: number,
  seconds: number,
): { angle: number; done: boolean } {
  const t = seconds <= 0 ? 1 : (now - start) / seconds;
  if (t >= 1) return { angle: 0, done: true };

  return { angle: astrolabe(t) * Math.PI * 2, done: false };
}

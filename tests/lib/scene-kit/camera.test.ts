import { describe, expect, it } from "vitest";
import {
  type Framing,
  type Pose,
  type Vec3,
  actionForKey,
  applyAction,
  blendPose,
  cameraPosition,
  clampRig,
  dragYaw,
  frame,
  framingFrom,
  orthoZoom,
  pinchZoom,
  poseAt,
  poseOf,
  restOf,
  settle,
  spinAt,
  wheelZoom,
} from "@/lib/scene-kit/camera";

const DEGREE = Math.PI / 180;

const yard = frame({ target: [0, 0, 0], distance: 20 });
const quarters: Framing = { ...yard, turn: { kind: "quarter" } };

const closeTo = (actual: Vec3, expected: Vec3) => {
  actual.forEach((value, index) => {
    expect(value).toBeCloseTo(expected[index] ?? Number.NaN, 6);
  });
};

describe("frame", () => {
  it("is a three-quarter view at 30° with ±30° of turn by default", () => {
    expect(yard.elevation).toBeCloseTo(30 * DEGREE);
    expect(yard.yaw).toBeCloseTo(45 * DEGREE);
    expect(yard.turn).toEqual({ kind: "clamp", limit: 30 * DEGREE });
    expect(yard.zoom.min).toBeLessThan(1);
    expect(yard.zoom.max).toBeGreaterThan(1);
  });

  it("keeps what the game asks for", () => {
    const tight = frame({ target: [1, 2, 3], distance: 10, elevation: 0.4, viewWidth: 7 });

    expect(tight.elevation).toBe(0.4);
    expect(tight.viewWidth).toBe(7);
    expect(tight.target).toEqual([1, 2, 3]);
  });
});

describe("framingFrom", () => {
  it("rests the camera where an existing scene put it", () => {
    const position: Vec3 = [8, 11, 14];
    const target: Vec3 = [1, 1, 2];
    const framing = framingFrom(position, target, { viewWidth: 30 });

    closeTo(cameraPosition(poseOf(framing, restOf(framing)), "orthographic"), position);
    closeTo(cameraPosition(poseOf(framing, restOf(framing)), "perspective"), position);
    expect(framing.viewWidth).toBe(30);
  });
});

describe("cameraPosition", () => {
  it("stands at the framing's distance and height angle", () => {
    const position = cameraPosition(poseOf(yard, restOf(yard)), "perspective");
    const [x, y, z] = position;

    expect(Math.hypot(x, y, z)).toBeCloseTo(20);
    expect(Math.asin(y / 20)).toBeCloseTo(30 * DEGREE);
    expect(x).toBeCloseTo(z);
  });

  it("comes nearer to zoom in perspective, and keeps its place in orthographic", () => {
    const zoomed = poseOf(yard, { yaw: yard.yaw, zoom: 2 });
    const [x, y, z] = cameraPosition(zoomed, "perspective");

    expect(Math.hypot(x, y, z)).toBeCloseTo(10);
    closeTo(
      cameraPosition(zoomed, "orthographic"),
      cameraPosition(poseOf(yard, restOf(yard)), "orthographic"),
    );
  });

  it("turns a whole circle back to where it started", () => {
    const pose = poseOf(yard, restOf(yard));

    closeTo(
      cameraPosition(pose, "orthographic", Math.PI * 2),
      cameraPosition(pose, "orthographic"),
    );
  });
});

describe("orthoZoom", () => {
  it("fills the canvas's width with the view's width, times the zoom", () => {
    const pose: Pose = { ...poseOf(yard, restOf(yard)), viewWidth: 40 };

    expect(orthoZoom(pose, 800)).toBe(20);
    expect(orthoZoom({ ...pose, zoom: 1.5 }, 800)).toBe(30);
  });
});

describe("the limits", () => {
  it("keep the turn within ±30° of the rest and the zoom within its clamps", () => {
    const wild = clampRig(yard, { yaw: yard.yaw + 2, zoom: 9 });

    expect(wild.yaw).toBeCloseTo(yard.yaw + 30 * DEGREE);
    expect(wild.zoom).toBe(yard.zoom.max);
    expect(clampRig(yard, { yaw: yard.yaw - 2, zoom: 0 })).toEqual({
      yaw: yard.yaw - 30 * DEGREE,
      zoom: yard.zoom.min,
    });
  });

  it("let quarter turns go all the way round", () => {
    expect(clampRig(quarters, { yaw: 9, zoom: 1 }).yaw).toBe(9);
  });
});

describe("a drag", () => {
  it("turns the view with the pointer, a whole width for a quarter turn", () => {
    const turned = dragYaw(quarters, restOf(quarters), -400, 800);

    expect(turned.yaw).toBeCloseTo(quarters.yaw + Math.PI / 4);
  });

  it("stops at the limit", () => {
    expect(dragYaw(yard, restOf(yard), -5000, 800).yaw).toBeCloseTo(yard.yaw + 30 * DEGREE);
  });

  it("settles on the nearest quarter when quarter turns are asked for", () => {
    const dragged = dragYaw(quarters, restOf(quarters), -500, 800);

    expect(settle(quarters, dragged).yaw).toBeCloseTo(quarters.yaw + Math.PI / 2);
    expect(settle(quarters, dragYaw(quarters, restOf(quarters), 300, 800)).yaw).toBeCloseTo(
      quarters.yaw,
    );
  });

  it("settles where it is otherwise", () => {
    const dragged = dragYaw(yard, restOf(yard), 100, 800);

    expect(settle(yard, dragged)).toEqual(dragged);
  });
});

describe("the wheel and a pinch", () => {
  it("zoom in when the wheel goes up and out when it goes down", () => {
    expect(wheelZoom(yard, restOf(yard), -100).zoom).toBeGreaterThan(1);
    expect(wheelZoom(yard, restOf(yard), 100).zoom).toBeLessThan(1);
  });

  it("stop at the clamps, so the page can scroll on", () => {
    const most = { yaw: yard.yaw, zoom: yard.zoom.max };

    expect(wheelZoom(yard, most, -100).zoom).toBe(yard.zoom.max);
  });

  it("follow the fingers' spread", () => {
    expect(pinchZoom(yard, restOf(yard), 1.2).zoom).toBeCloseTo(1.2);
    expect(pinchZoom(yard, restOf(yard), 100).zoom).toBe(yard.zoom.max);
  });
});

describe("the keys", () => {
  it("are Q and E, + and -, and 0", () => {
    expect(actionForKey({ key: "q", code: "KeyQ" })).toBe("left");
    expect(actionForKey({ key: "E", code: "KeyE" })).toBe("right");
    expect(actionForKey({ key: "+", code: "Equal" })).toBe("in");
    expect(actionForKey({ key: "=", code: "Equal" })).toBe("in");
    expect(actionForKey({ key: "-", code: "Minus" })).toBe("out");
    expect(actionForKey({ key: "+", code: "NumpadAdd" })).toBe("in");
    expect(actionForKey({ key: "0", code: "Digit0" })).toBe("reset");
    expect(actionForKey({ key: "a", code: "KeyA" })).toBeNull();
    expect(actionForKey({ key: "Tab", code: "Tab" })).toBeNull();
  });

  it("work by the key's place on a Cyrillic layout", () => {
    expect(actionForKey({ key: "й", code: "KeyQ" })).toBe("left");
    expect(actionForKey({ key: "у", code: "KeyE" })).toBe("right");
  });

  it("turn a step either way within the limits, and 0 goes back to the rest", () => {
    const left = applyAction(yard, restOf(yard), "left");
    const right = applyAction(yard, restOf(yard), "right");

    expect(left.yaw).toBeGreaterThan(yard.yaw);
    expect(right.yaw).toBeLessThan(yard.yaw);

    let far = restOf(yard);
    for (let press = 0; press < 10; press += 1) far = applyAction(yard, far, "left");
    expect(far.yaw).toBeCloseTo(yard.yaw + 30 * DEGREE);
    expect(applyAction(yard, far, "reset")).toEqual(restOf(yard));
  });

  it("turn a quarter at a time when quarter turns are asked for", () => {
    const once = applyAction(quarters, restOf(quarters), "left");
    const twice = applyAction(quarters, once, "left");

    expect(once.yaw).toBeCloseTo(quarters.yaw + Math.PI / 2);
    expect(twice.yaw).toBeCloseTo(quarters.yaw + Math.PI);
  });

  it("zoom a step in and out", () => {
    const zoomedIn = applyAction(yard, restOf(yard), "in");

    expect(zoomedIn.zoom).toBeGreaterThan(1);
    expect(applyAction(yard, zoomedIn, "out").zoom).toBeCloseTo(1);
  });
});

describe("a move", () => {
  const from = poseOf(yard, restOf(yard));
  const station = frame({ target: [10, 0, -4], distance: 12, viewWidth: 18 });
  const to = poseOf(station, { yaw: station.yaw, zoom: 1.5 });

  it("starts where the camera was and ends where it goes", () => {
    expect(blendPose(from, to, 0)).toEqual(from);
    expect(blendPose(from, to, 1).target).toEqual(to.target);
    expect(blendPose(from, to, 1).zoom).toBeCloseTo(to.zoom);
  });

  it("is over once its time has passed, and lands exactly", () => {
    const move = { from, to, start: 10, seconds: 1.1 };

    expect(poseAt(move, 10).pose).toEqual(from);
    expect(poseAt(move, 10.5).done).toBe(false);
    expect(poseAt(move, 11.2)).toEqual({ pose: to, done: true });
  });

  it("jumps when it has no time, as under reduced motion", () => {
    expect(poseAt({ from, to, start: 10, seconds: 0 }, 10)).toEqual({ pose: to, done: true });
  });

  it("moves zoom by ratio, so halfway between 1 and 4 is 2", () => {
    expect(blendPose({ ...from, zoom: 1 }, { ...from, zoom: 4 }, 0.5).zoom).toBeCloseTo(2);
  });
});

describe("spinAt", () => {
  it("goes once round and ends where it started", () => {
    expect(spinAt(0, 0, 5).angle).toBe(0);
    expect(spinAt(0, 2.5, 5).angle).toBeGreaterThan(Math.PI);
    expect(spinAt(0, 2.5, 5).angle).toBeLessThan(Math.PI * 2);
    expect(spinAt(0, 5, 5)).toEqual({ angle: 0, done: true });
    expect(spinAt(0, 0, 0)).toEqual({ angle: 0, done: true });
  });
});

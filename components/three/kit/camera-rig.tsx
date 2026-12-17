"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useRef } from "react";
import { assign } from "@/components/three/code-islands/mutate";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  type Framing,
  type Move,
  type Pose,
  type RigState,
  actionForKey,
  applyAction,
  cameraPosition,
  dragYaw,
  orthoZoom,
  pinchZoom,
  poseAt,
  poseOf,
  restOf,
  settle,
  spinAt,
  wheelZoom,
} from "@/lib/scene-kit/camera";
import { CIRCLE_SECONDS, FLIGHT_SECONDS, STEP_SECONDS } from "@/lib/scene-kit/ease";

type CameraRigProps = {
  // Where the camera rests and how far the learner may move it (lib/scene-kit/camera.ts, `frame`).
  // Keep it stable (a constant or a memo): a new framing flies the camera to it, in 1.1 s.
  framing: Framing;
  // Grows by one on every success: the camera circles the target once.
  circle?: number;
  circleSeconds?: number;
  // Every move jumps instead of easing, and there is no circle. Under prefers-reduced-motion by
  // default.
  still?: boolean;
  // Names the canvas for assistive technology and lets it take focus with Tab, so that Q and E
  // turn the view, + and - zoom it, and 0 resets it. Without it the keys answer only a canvas that
  // was focused some other way. A canvas that takes focus must not sit inside aria-hidden.
  label?: string;
  // Whether a drag, a pinch and the wheel move the camera; true by default.
  interactive?: boolean;
};

const seconds = () => performance.now() / 1000;

// The width the wheel's delta is counted in: pixels, lines or pages.
function wheelPixels(event: WheelEvent, height: number): number {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * 16;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * height;

  return event.deltaY;
}

// The games' one camera (docs/superpowers/specs/2026-12-11-redesign-design.md, section 5,
// "Camera"): a three-quarter view that a mouse drag or one finger turns within the framing's
// limits (or by quarter turns), that the wheel or a pinch zooms within its clamps, and that the
// keyboard moves on the focused canvas. The canvas keeps `touch-action: pan-y`, so a vertical
// swipe still scrolls the page. Steps ease on the astrolabe curve; a drag follows the pointer.
// It works with an orthographic camera (the view's width follows the canvas) and a perspective
// one (zoom brings it nearer), and asks for frames only while it moves.
//
// A drag ends with a click on whatever is under the pointer: a game's click handler can read the
// event's `delta` (pixels the pointer moved) and ignore a click that ended a drag.
export function CameraRig({
  framing,
  circle = 0,
  circleSeconds = CIRCLE_SECONDS,
  still,
  label,
  interactive = true,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const width = useThree((state) => state.size.width);
  const invalidate = useThree((state) => state.invalidate);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isStill = still ?? prefersStillness;

  const framingRef = useRef(framing);
  const stateRef = useRef<RigState>(restOf(framing));
  const shownRef = useRef<Pose>(poseOf(framing, restOf(framing)));
  const moveRef = useRef<Move | null>(null);
  const spinRef = useRef<number | null>(null);
  const stillRef = useRef(isStill);

  useEffect(() => {
    stillRef.current = isStill;
  }, [isStill]);

  // Eases from what is shown to `next` (at once when still).
  const goTo = useCallback(
    (next: RigState, duration: number) => {
      stateRef.current = next;
      moveRef.current = {
        from: shownRef.current,
        to: poseOf(framingRef.current, next),
        start: seconds(),
        seconds: stillRef.current ? 0 : duration,
      };
      invalidate();
    },
    [invalidate],
  );

  // Shows `next` at once: the pointer and the wheel move the view directly.
  const show = useCallback(
    (next: RigState) => {
      stateRef.current = next;
      moveRef.current = null;
      shownRef.current = poseOf(framingRef.current, next);
      invalidate();
    },
    [invalidate],
  );

  useEffect(() => {
    if (framingRef.current === framing) return;
    framingRef.current = framing;
    goTo(restOf(framing), FLIGHT_SECONDS);
  }, [framing, goTo]);

  useEffect(() => {
    if (circle <= 0 || stillRef.current) return;
    spinRef.current = seconds();
    invalidate();
  }, [circle, invalidate]);

  useEffect(() => {
    const before = {
      touchAction: canvas.style.getPropertyValue("touch-action"),
      tabIndex: canvas.getAttribute("tabindex"),
      role: canvas.getAttribute("role"),
      label: canvas.getAttribute("aria-label"),
    };
    canvas.style.setProperty("touch-action", "pan-y");
    if (label !== undefined) {
      canvas.setAttribute("tabindex", "0");
      canvas.setAttribute("role", "application");
      canvas.setAttribute("aria-label", label);
    }

    // The pointers on the canvas, and the distance between two of them at the last move.
    const pointers = new Map<number, { x: number; y: number }>();
    let spread = 0;
    const measure = () => {
      const points = [...pointers.values()];
      const one = points.at(0);
      const other = points.at(1);

      return one && other ? Math.hypot(one.x - other.x, one.y - other.y) : 0;
    };

    const onDown = (event: PointerEvent) => {
      if (!interactive || (event.pointerType === "mouse" && event.button !== 0)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      spread = pointers.size === 2 ? measure() : 0;
    };

    const onMove = (event: PointerEvent) => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 1) {
        const dx = event.clientX - last.x;
        if (dx !== 0) show(dragYaw(framingRef.current, stateRef.current, dx, canvas.clientWidth));
      } else if (pointers.size === 2) {
        const next = measure();
        if (spread > 0 && next > 0) {
          show(pinchZoom(framingRef.current, stateRef.current, next / spread));
        }
        spread = next;
      }
    };

    // A pointer that lifts, or that the browser takes for scrolling the page (pointercancel).
    const onUp = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return;
      spread = pointers.size === 2 ? measure() : 0;
      if (pointers.size > 0) return;
      const settled = settle(framingRef.current, stateRef.current);
      if (settled.yaw !== stateRef.current.yaw) goTo(settled, STEP_SECONDS);
    };

    // The page scrolls on when the zoom is at its clamp.
    const onWheel = (event: WheelEvent) => {
      if (!interactive) return;
      const pixels = wheelPixels(event, canvas.clientHeight);
      const next = wheelZoom(framingRef.current, stateRef.current, pixels);
      if (next.zoom === stateRef.current.zoom) return;
      event.preventDefault();
      show(next);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const action = actionForKey(event);
      if (!action) return;
      event.preventDefault();
      goTo(applyAction(framingRef.current, stateRef.current, action), STEP_SECONDS);
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("lostpointercapture", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("keydown", onKey);

    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("lostpointercapture", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
      canvas.style.setProperty("touch-action", before.touchAction);
      const restore = (name: string, value: string | null) => {
        if (value === null) canvas.removeAttribute(name);
        else canvas.setAttribute(name, value);
      };
      restore("tabindex", before.tabIndex);
      restore("role", before.role);
      restore("aria-label", before.label);
    };
  }, [canvas, label, interactive, show, goTo]);

  // Before the scene's other frame callbacks (the day's easing aside), so that everything that
  // projects through the camera in this frame sees where it stands now.
  useFrame(() => {
    const now = seconds();
    let isMoving = false;

    const move = moveRef.current;
    if (move) {
      const at = poseAt(move, now);
      shownRef.current = at.pose;
      if (at.done) moveRef.current = null;
      else isMoving = true;
    }

    let spin = 0;
    if (spinRef.current !== null) {
      const at = spinAt(spinRef.current, now, stillRef.current ? 0 : circleSeconds);
      spin = at.angle;
      if (at.done) spinRef.current = null;
      else isMoving = true;
    }

    const pose = shownRef.current;
    const isOrthographic = "isOrthographicCamera" in camera;
    camera.position.set(
      ...cameraPosition(pose, isOrthographic ? "orthographic" : "perspective", spin),
    );
    camera.lookAt(...pose.target);
    if (isOrthographic) assign(camera, { zoom: orthoZoom(pose, width) });
    camera.updateProjectionMatrix();

    if (isMoving) invalidate();
  }, -1);

  return null;
}

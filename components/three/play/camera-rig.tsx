"use client";

import { useFrame } from "@react-three/fiber";
import { useRapier } from "@react-three/rapier";
import { useMemo, useRef } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { useEngine } from "@/components/three/play/engine";
import type { PlayLevel } from "@/lib/play/module";
import { CAMERA_GROUPS } from "@/lib/play/physics";
import { ARM, armDirection, armOffset, lookBy, stepArm, zoomBy } from "@/lib/play/spring-arm";
import { approach } from "@/lib/play/character";
import { playInput, usePlaySession } from "@/store/play-session-store";

// Pixels of look before the tutorial's "look" counts as done.
const LOOKED = 60;
const FIELD = { wide: 46, tall: 62 } as const;

const UPRIGHT = { x: 0, y: 0, z: 0, w: 1 } as const;

// The camera on its spring arm: it follows the character smoothly, turns and zooms as the learner
// asks, comes closer before a wall instead of going through it, and sways and shakes a little
// unless that is switched off.
export function CameraRig({ level, far }: { level: PlayLevel; far: number }) {
  const { actor, arm, settings, isStill } = useEngine();
  const { world, rapier } = useRapier();
  const ball = useMemo(() => new rapier.Ball(ARM.radius), [rapier]);
  const scratch = useRef({ pivot: new Vector3(), isPlaced: false, looked: 0, time: 0 });

  // After the world has moved (-2) and the character's place is read (0 is too late for it, so
  // both run below zero), before the picture (1).
  useFrame(({ camera, size }, delta) => {
    const { current } = scratch;
    const dt = Math.min(delta, 0.1);
    current.time += dt;

    const look = playInput.takeLook();
    const held = playInput.turn();
    const dx = look.dx + (held.x * ARM.keyTurn * dt) / ARM.drag;
    const dy = look.dy + (held.y * ARM.keyTurn * 0.6 * dt) / ARM.drag;
    if (dx !== 0 || dy !== 0) {
      lookBy(arm, dx, dy, settings.invertY);
      current.looked += Math.abs(dx) + Math.abs(dy);
      if (current.looked > LOOKED) usePlaySession.getState().did("look", level.tutorial);
    }
    if (look.zoom !== 1) zoomBy(arm, look.zoom);

    const { x, y, z } = actor.position;
    if (current.isPlaced) {
      current.pivot.set(
        approach(current.pivot.x, x, ARM.follow, dt),
        approach(current.pivot.y, y + ARM.pivotHeight, ARM.follow, dt),
        approach(current.pivot.z, z, ARM.follow, dt),
      );
    } else {
      current.pivot.set(x, y + ARM.pivotHeight, z);
      current.isPlaced = true;
    }

    const way = armDirection(arm);
    const hit = world.castShape(
      current.pivot,
      UPRIGHT,
      way,
      ball,
      0,
      ARM.length.max,
      true,
      undefined,
      CAMERA_GROUPS,
    );
    stepArm(arm, hit ? hit.time_of_impact : ARM.length.max, actor.pace, dt);

    const shift = armOffset(arm, actor.pace, current.time, {
      hasSway: !isStill,
      hasShake: settings.cameraShake && !isStill,
    });
    const back = armDirection(arm);
    camera.position.set(
      current.pivot.x + back.x * arm.reach + Math.cos(arm.yaw) * shift.side,
      current.pivot.y + back.y * arm.reach + shift.up,
      current.pivot.z + back.z * arm.reach - Math.sin(arm.yaw) * shift.side,
    );
    camera.lookAt(current.pivot);

    if (camera instanceof PerspectiveCamera) {
      const fov = size.width < size.height ? FIELD.tall : FIELD.wide;
      if (camera.fov !== fov || camera.far !== far) {
        assign(camera, { fov, far });
        camera.updateProjectionMatrix();
      }
    }
  }, -1);

  return null;
}

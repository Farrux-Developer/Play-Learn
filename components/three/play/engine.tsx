"use client";

import { useBeforePhysicsStep, useRapier } from "@react-three/rapier";
import { createContext, use, useEffect, useMemo, useRef } from "react";
import type { Vector3 } from "three";
import type { Vec3 } from "@/lib/play/module";
import { zoneGroups } from "@/lib/play/physics";
import type { PlaySettings } from "@/lib/play/settings";
import type { Arm } from "@/lib/play/spring-arm";

// What the parts of one running level share. `actor` and `arm` change in place every frame, so
// nothing of them goes through React.
export type Engine = {
  // Where the character is drawn, its speed as a part of its full one, and the height of the ground
  // under it.
  actor: { position: Vector3; pace: number; floor: number };
  arm: Arm;
  settings: PlaySettings;
  isStill: boolean;
  // The game says that something of its own happened: a step of the tutorial may wait for it.
  signal: (name: string) => void;
  // The level is done.
  complete: () => void;
};

export const EngineContext = createContext<Engine | null>(null);

export function useEngine(): Engine {
  const engine = use(EngineContext);
  if (!engine) throw new Error("useEngine is read inside a running level only.");

  return engine;
}

type ZoneProps = {
  at: Vec3;
  size: Vec3;
  by: readonly ("character" | "crate")[];
  onChange: (isTaken: boolean) => void;
};

const UPRIGHT = { x: 0, y: 0, z: 0, w: 1 } as const;

// A place that knows whether a character or a crate is in it. It asks the world after every few
// steps, so it needs no collider and no events of its own.
const EVERY = 4;

export function Zone({ at, size, by, onChange }: ZoneProps) {
  const { world, rapier } = useRapier();
  const state = useRef({ isTaken: false, step: 0 });
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  }, [onChange]);
  const shape = useMemo(
    () => new rapier.Cuboid(size[0] / 2, size[1] / 2, size[2] / 2),
    [rapier, size],
  );

  useBeforePhysicsStep(() => {
    const zone = state.current;
    zone.step += 1;
    if (zone.step % EVERY !== 0) return;
    const hit = world.intersectionWithShape(
      { x: at[0], y: at[1], z: at[2] },
      UPRIGHT,
      shape,
      undefined,
      zoneGroups(by),
    );
    const isTaken = hit !== null;
    if (isTaken === zone.isTaken) return;
    zone.isTaken = isTaken;
    latest.current(isTaken);
  });

  return null;
}

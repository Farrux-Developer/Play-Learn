// The engine's test scene, as data: what stands where on its two levels. The scene
// (components/three/play/lab-scene.tsx) builds it, and tests/lib/play/lab.test.ts walks through it
// in a Rapier world without a picture.
import type { TutorialStep, Vec3 } from "@/lib/play/module";
import type { Surface } from "@/lib/play/physics";

export type Tone = "sand" | "wood" | "web" | "ai" | "backend" | "game-dev";

export type Solid = {
  at: Vec3;
  size: Vec3;
  // A turn round the x axis, for a ramp that climbs along -z.
  tilt?: number;
  surface: Surface;
  tone: Tone;
};

// A platform that goes there and back once every `seconds`.
export type Mover = { from: Vec3; to: Vec3; size: Vec3; seconds: number; tone: Tone };

export type LabLevel = {
  id: string;
  start: Vec3;
  tutorial: readonly TutorialStep[];
  solids: readonly Solid[];
  movers: readonly Mover[];
  // Crates that are there from the start, and those that keep falling.
  crates: readonly Vec3[];
  shower?: { over: Vec3; spread: number; every: number; count: number };
  // A plate that a crate (or the character) holds down, and the gate it opens.
  plate?: { at: Vec3; size: Vec3 };
  gate?: { at: Vec3; size: Vec3; drop: number };
  goal: Vec3;
};

export const CRATE_SIZE = 1;

// Where a mover is at `time`: it eases at both ends, so nobody is thrown off.
export function moverAt(mover: Mover, time: number): Vec3 {
  const share = (1 - Math.cos((time / mover.seconds) * Math.PI * 2)) / 2;
  const along = (axis: 0 | 1 | 2) => mover.from[axis] + (mover.to[axis] - mover.from[axis]) * share;

  return [along(0), along(1), along(2)];
}

// Steps to walk up, a gap, a jump up, a moving platform, a ramp.
const platforms: LabLevel = {
  id: "platforms",
  start: [0, 1, 3],
  tutorial: [
    { id: "move", until: "move" },
    { id: "look", until: "look" },
    { id: "jump", until: "jump", at: [0, 1.6, -8] },
    { id: "ride", until: "reach", at: [0, 3, -26.5] },
    { id: "goal", until: { signal: "goal" }, at: [0, 4.4, -34.4] },
  ],
  solids: [
    { at: [0, -0.5, 0], size: [12, 1, 12], surface: "clay", tone: "sand" },
    { at: [0, 0.15, -3.4], size: [4, 0.3, 0.8], surface: "wood", tone: "wood" },
    { at: [0, 0.3, -4.2], size: [4, 0.6, 0.8], surface: "wood", tone: "wood" },
    { at: [0, 0.2, -6.6], size: [4, 1.4, 4], surface: "clay", tone: "web" },
    { at: [0, 0.4, -12.1], size: [3, 1, 3], surface: "clay", tone: "ai" },
    { at: [0, 1.4, -16.7], size: [3, 1, 3], surface: "clay", tone: "backend" },
    { at: [0, 1.4, -32.2], size: [7, 1, 7], surface: "clay", tone: "game-dev" },
    { at: [0, 2.357, -31.345], size: [3, 0.3, 3.985], tilt: 0.306, surface: "wood", tone: "wood" },
    { at: [0, 2.5, -34.4], size: [3, 1.2, 2.4], surface: "clay", tone: "sand" },
  ],
  movers: [
    { from: [0, 1.65, -19.9], to: [0, 1.65, -27], size: [3, 0.5, 3], seconds: 9, tone: "web" },
  ],
  crates: [
    [4, 0.5, -1],
    [4, 1.5, -1],
    [-4, 0.5, 0.5],
  ],
  goal: [0, 3.1, -34.4],
};

// A yard where crates keep falling: one has to hold the plate down, so that the gate stays open.
const crates: LabLevel = {
  id: "crates",
  start: [0, 1, 5],
  tutorial: [
    { id: "push", until: { signal: "plate" }, at: [-4, 1.6, -3] },
    { id: "gate", until: { signal: "goal" }, at: [0, 2.2, -14] },
  ],
  solids: [
    { at: [0, -0.5, 0], size: [16, 1, 16], surface: "clay", tone: "sand" },
    { at: [0, -0.5, -12.5], size: [4, 1, 9], surface: "clay", tone: "game-dev" },
    { at: [-8, 0.6, 0], size: [0.6, 1.2, 16.6], surface: "wood", tone: "wood" },
    { at: [8, 0.6, 0], size: [0.6, 1.2, 16.6], surface: "wood", tone: "wood" },
    { at: [0, 0.6, 8], size: [15.4, 1.2, 0.6], surface: "wood", tone: "wood" },
    { at: [-4.85, 1.4, -8], size: [6.3, 2.8, 0.6], surface: "clay", tone: "ai" },
    { at: [4.85, 1.4, -8], size: [6.3, 2.8, 0.6], surface: "clay", tone: "ai" },
  ],
  movers: [],
  crates: [
    [-4, 0.5, 1],
    [3, 0.5, 2],
  ],
  shower: { over: [4, 9, -2], spread: 2.4, every: 0.8, count: 16 },
  plate: { at: [-4, 0.05, -3], size: [2, 0.1, 2] },
  gate: { at: [0, 1.3, -8], size: [3.4, 2.6, 0.4], drop: 2.7 },
  goal: [0, 0, -14],
};

export const labLevels: readonly LabLevel[] = [platforms, crates];

export const LAB_ID = "lab";
export const LAB_PATH = "/play/lab";

// The day and the night of the 3D scenes, as plain data and pure functions. It imports no Three.js
// code: the scenes read these numbers each frame and set their lights, background and fog from them,
// and the hero's server-drawn picture shades its faces from the same numbers.
import { sky } from "@/lib/design-tokens";
import type { Vec3 } from "@/lib/hero/layout";
import type { ThemeMode } from "@/lib/theme/mode";

export type Look = {
  sky: { top: string; horizon: string };
  // A light's colour, and what its intensity is multiplied by: the night's lights are white, as
  // they were before there was a day, and their scale is 1.
  ambient: { color: string; scale: number };
  sun: { color: string; scale: number };
  fog: { near: number; far: number };
  // How much of the stars, the clouds and the islands' glow shows, from 0 to 1.
  stars: number;
  clouds: number;
  glow: number;
};

export const looks = {
  night: {
    sky: sky.night,
    ambient: { color: "#ffffff", scale: 1 },
    sun: { color: "#ffffff", scale: 1 },
    fog: { near: 30, far: 90 },
    stars: 1,
    clouds: 0,
    glow: 1,
  },
  // A warm evening: the light is low and golden, the sky pale, the glows soft.
  day: {
    sky: sky.day,
    ambient: { color: "#ffe9d6", scale: 1.15 },
    sun: { color: "#ffcf99", scale: 0.95 },
    fog: { near: 24, far: 70 },
    stars: 0,
    clouds: 1,
    glow: 0.35,
  },
} as const satisfies Record<"night" | "day", Look>;

// 0 is the night, 1 the day.
export function dayOf(mode: ThemeMode): 0 | 1 {
  return mode === "light" ? 1 : 0;
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
// Exact at both ends, which `a + (b - a) * t` is not.
const lerp = (from: number, to: number, t: number) => from * (1 - t) + to * t;

// Two #rrggbb colours mixed channel by channel in sRGB, as #rrggbb.
function mixHex(from: string, to: string, t: number): string {
  const channel = (hex: string, index: number) =>
    parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);

  return `#${[0, 1, 2]
    .map((index) =>
      Math.round(lerp(channel(from, index), channel(to, index), t))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

// The look at `day` of the way from the night to the day.
export function blendLook(day: number): Look {
  const t = clamp01(day);
  const { night, day: noon } = looks;
  const light = (from: Look["sun"], to: Look["sun"]) => ({
    color: mixHex(from.color, to.color, t),
    scale: lerp(from.scale, to.scale, t),
  });

  return {
    sky: {
      top: mixHex(night.sky.top, noon.sky.top, t),
      horizon: mixHex(night.sky.horizon, noon.sky.horizon, t),
    },
    ambient: light(night.ambient, noon.ambient),
    sun: light(night.sun, noon.sun),
    fog: {
      near: lerp(night.fog.near, noon.fog.near, t),
      far: lerp(night.fog.far, noon.fog.far, t),
    },
    stars: lerp(night.stars, noon.stars, t),
    clouds: lerp(night.clouds, noon.clouds, t),
    glow: lerp(night.glow, noon.glow, t),
  };
}

// How much of the islands' glow shows at `day`: the one number of the look that the hero's many
// small parts read each frame, without building a whole look for it.
export function glowAt(day: number): number {
  return lerp(looks.night.glow, looks.day.glow, clamp01(day));
}

export function mixVec3(from: Vec3, to: Vec3, t: number): Vec3 {
  return [lerp(from[0], to[0], t), lerp(from[1], to[1], t), lerp(from[2], to[2], t)];
}

// How fast the scenes move to the other theme: the gap closes by a factor of e every 1/5 s, so a
// second leaves under 1% of it.
const EASE_RATE = 5;
// Closer than this to the target, the scene is there.
const ARRIVED = 0.002;

// One step of the change from the theme the scene shows (`current`, 0 to 1) toward the one the
// page has (`target`), after `seconds`. It never passes the target. `snap` goes there at once:
// with reduced motion, and for the first frame.
export function easeDay(current: number, target: number, seconds: number, snap = false): number {
  if (snap) return target;
  const next = target + (current - target) * Math.exp(-EASE_RATE * seconds);

  return Math.abs(next - target) < ARRIVED ? target : next;
}

// The numbers of the games' shared look, the "lantern-lit miniature" (docs/superpowers/specs/
// 2026-12-11-redesign-design.md, section 5), without Three.js: the toon ramp, how far the day
// lightens the toon colours, and how brightly the paper lanterns burn. The kit's materials
// (components/three/kit/) read them, and so can a game's still picture.
import { islandColors } from "@/lib/design-tokens";
import { glowAt } from "@/lib/theme/atmosphere";

// The one gradient map of every toon material: three flat steps from shade to light, as the red
// channel of a 3 by 1 texture made in code, so there is nothing to download.
export const TOON_STEPS = [0.42, 0.72, 1] as const;

export function toonRampPixels(): Uint8Array {
  return Uint8Array.from(TOON_STEPS, (step) => Math.round(step * 255));
}

// By day the toon colours are mixed this far toward white: just enough that their shade does not
// read as mud against the pale sky, and not so much that they fade.
const DAY_TINT = 0.05;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// How far toward white the toon colours are mixed at `day` (0 the night, 1 the day).
export function toonTintAt(day: number): number {
  return DAY_TINT * clamp01(day);
}

// The postprocessing bloom catches only what is brighter than this (in linear luminance), so only
// the lanterns' hearts bloom, never a lit wall. components/three/effects.tsx never goes lower.
export const BLOOM_THRESHOLD = 0.9;

export const LANTERN = {
  // Oiled paper lit from inside: the amber of the Backend island, warm and never neon.
  paper: islandColors.backend.top,
  // How many times brighter than its colour a lantern's heart is at night: enough to pass the bloom's
  // threshold. By day the scene's glow (lib/theme/atmosphere.ts) dims it below.
  strength: 2.2,
  // The light at a lantern's silhouette, as a part of its heart's: paper seen edge-on is thicker,
  // so the rim is darker and a round lantern reads as round without a texture.
  edge: 0.55,
} as const;

// What a lantern's light is multiplied by at `day`.
export function lanternGlowAt(day: number, strength: number = LANTERN.strength): number {
  return strength * glowAt(day);
}

// The linear luminance of a #rrggbb colour (sRGB decoded, Rec. 709 weights): what the bloom
// compares with its threshold.
export function linearLuminance(hex: string): number {
  const linear = (index: number) => {
    const channel = parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;

    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };

  return 0.2126 * linear(0) + 0.7152 * linear(1) + 0.0722 * linear(2);
}

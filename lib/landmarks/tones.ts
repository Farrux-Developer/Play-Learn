// The colours a landmark is painted with: its island's three tokens (top, side, rock) from
// lib/design-tokens.ts, which mirrors app/globals.css, and its detail colour from the design
// document's island table (docs/superpowers/specs/2026-12-11-redesign-design.md, section 2).
// The details are lanterns and trim, not tokens of the page, so they are written here in oklch.
import { islandColors } from "@/lib/design-tokens";
import { hexToRgb, mix, oklch, type RGB, shade } from "@/lib/landmarks/colour";

export type LandmarkId = keyof typeof islandColors;

// In the order the hero sets them out, left to right: Web, AI, Backend, Game Dev.
export const landmarkIds = [
  "web",
  "ai",
  "backend",
  "game-dev",
] as const satisfies readonly LandmarkId[];

// The site's one accent, as the night's gilt token: the rete, the armillary rings, trim.
export const GILT: RGB = oklch(0.82, 0.09, 85);
// Whether a colour is the gilt or a shade of it (`shade(GILT, amount)`, lighter or darker): the
// trim that brightens when the pointer rests on an island's name. Every gilt shade lies on the
// line from the gilt to white or to black, and nothing else the landmarks paint does.
export function isGilt(colour: RGB): boolean {
  const toward = (end: number) => {
    // How far along the line toward `end` the colour lies, read from the channel that moves most.
    const spans = GILT.map((channel) => end - channel);
    const axis = spans.reduce(
      (best, span, index) => (Math.abs(span) > Math.abs(spans[best] ?? 0) ? index : best),
      0,
    );
    const amount = ((colour[axis] ?? 0) - (GILT[axis] ?? 0)) / (spans[axis] ?? 1);
    if (!(amount >= -1e-9 && amount <= 1 + 1e-9)) return false;
    const expected = mix(GILT, [end, end, end], amount);

    return expected.every((channel, index) => Math.abs(channel - (colour[index] ?? 0)) < 1e-9);
  };

  return toward(1) || toward(0);
}

// The warm glass of a lamp that never goes out: the lanterns by the caravanserai's gate and the
// workshop's window. The scene lights it at night through the `lamp` vertex attribute; nothing
// else the landmarks paint is this colour.
export const LAMP: RGB = oklch(0.88, 0.12, 75);

export const isLamp = (colour: RGB): boolean =>
  LAMP.every((channel, index) => Math.abs(channel - (colour[index] ?? 0)) < 1e-9);

// Ganch, the white plaster of the courtyards; and the dark of a doorway or a niche.
const GANCH: RGB = oklch(0.95, 0.015, 85);
const NICHE: RGB = oklch(0.24, 0.035, 262);

const details: Record<LandmarkId, RGB> = {
  // Saffron windows.
  web: oklch(0.84, 0.15, 80),
  // Gilt rings and nodes.
  ai: GILT,
  // Turquoise dome tiles.
  backend: oklch(0.72, 0.11, 200),
  // Madder.
  "game-dev": oklch(0.52, 0.16, 25),
};

export type LandmarkTones = {
  readonly top: RGB;
  readonly side: RGB;
  readonly rock: RGB;
  readonly detail: RGB;
  // Steps either side of the tokens, for courses of brick, shaded ledges and lit edges.
  readonly topLight: RGB;
  readonly topShade: RGB;
  readonly sideLight: RGB;
  readonly sideShade: RGB;
  readonly rockShade: RGB;
  readonly gilt: RGB;
  readonly ganch: RGB;
  readonly niche: RGB;
};

export function landmarkTones(id: LandmarkId): LandmarkTones {
  const tokens = islandColors[id];
  const [top, side, rock] = [hexToRgb(tokens.top), hexToRgb(tokens.side), hexToRgb(tokens.rock)];

  return {
    top,
    side,
    rock,
    detail: details[id],
    topLight: shade(top, 0.12),
    topShade: mix(top, side, 0.35),
    sideLight: mix(side, top, 0.18),
    sideShade: shade(side, -0.12),
    rockShade: shade(rock, -0.2),
    gilt: GILT,
    ganch: GANCH,
    niche: NICHE,
  };
}

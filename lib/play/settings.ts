// What the learner may set in the hall and in every 3D game, how a saved copy is read back, and what
// the picture is made of at each quality. Plain data: store/play-settings-store.ts keeps it,
// components/play/settings-panel.tsx shows it, components/three/play/ draws by it.
import type { KeyLayout } from "@/lib/play/input";
import { DEFAULT_TUNING, type PhysicsTuning, TUNING_RANGE } from "@/lib/play/physics";
import { isRecord } from "@/lib/progress/data";

export const qualities = ["auto", "low", "medium", "high"] as const;
export const drawDistances = ["near", "medium", "far"] as const;
export const dprLimits = [1, 1.5, 2] as const;
export const keyLayouts = ["wasd", "arrows"] as const satisfies readonly KeyLayout[];
export const uiScales = [0.9, 1, 1.15, 1.3] as const;
export const colourSchemes = ["standard", "redGreen", "blueYellow"] as const;

type Quality = (typeof qualities)[number];
export type Tier = Exclude<Quality, "auto">;
type DrawDistance = (typeof drawDistances)[number];
export type ColourScheme = (typeof colourSchemes)[number];

export type PlaySettings = {
  quality: Quality;
  shadows: boolean;
  antialias: boolean;
  // Ambient occlusion, depth of field and grain.
  effects: boolean;
  drawDistance: DrawDistance;
  dprLimit: (typeof dprLimits)[number];
  mouseSensitivity: number;
  touchSensitivity: number;
  invertY: boolean;
  layout: KeyLayout;
  cameraShake: boolean;
  uiScale: (typeof uiScales)[number];
  // Null follows the system.
  reducedMotion: boolean | null;
  colours: ColourScheme;
  tuning: PhysicsTuning;
};

export const SENSITIVITY = { min: 0.2, max: 3, step: 0.1 } as const;

export const defaultSettings: PlaySettings = {
  quality: "auto",
  shadows: true,
  antialias: true,
  effects: true,
  drawDistance: "medium",
  dprLimit: 2,
  mouseSensitivity: 1,
  touchSensitivity: 1,
  invertY: false,
  layout: "wasd",
  cameraShake: true,
  uiScale: 1,
  reducedMotion: null,
  colours: "standard",
  tuning: DEFAULT_TUNING,
};

const oneOf = <T>(options: readonly T[], value: unknown, fallback: T): T =>
  options.find((option) => option === value) ?? fallback;
const flag = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);
const within = (value: unknown, { min, max }: { min: number; max: number }, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;

// A saved copy, read defensively: whatever is missing or makes no sense is the default.
export function parseSettings(value: unknown): PlaySettings {
  if (!isRecord(value)) return defaultSettings;
  const tuning = isRecord(value.tuning) ? value.tuning : {};
  const base = defaultSettings;

  return {
    quality: oneOf(qualities, value.quality, base.quality),
    shadows: flag(value.shadows, base.shadows),
    antialias: flag(value.antialias, base.antialias),
    effects: flag(value.effects, base.effects),
    drawDistance: oneOf(drawDistances, value.drawDistance, base.drawDistance),
    dprLimit: oneOf(dprLimits, value.dprLimit, base.dprLimit),
    mouseSensitivity: within(value.mouseSensitivity, SENSITIVITY, base.mouseSensitivity),
    touchSensitivity: within(value.touchSensitivity, SENSITIVITY, base.touchSensitivity),
    invertY: flag(value.invertY, base.invertY),
    layout: oneOf(keyLayouts, value.layout, base.layout),
    cameraShake: flag(value.cameraShake, base.cameraShake),
    uiScale: oneOf(uiScales, value.uiScale, base.uiScale),
    reducedMotion: typeof value.reducedMotion === "boolean" ? value.reducedMotion : null,
    colours: oneOf(colourSchemes, value.colours, base.colours),
    tuning: {
      gravity: within(tuning.gravity, TUNING_RANGE.gravity, base.tuning.gravity),
      jumpHeight: within(tuning.jumpHeight, TUNING_RANGE.jumpHeight, base.tuning.jumpHeight),
      bounce: within(tuning.bounce, TUNING_RANGE.bounce, base.tuning.bounce),
    },
  };
}

// The three qualities, from the lightest. `auto` starts in the middle and moves one at a time.
const tiers = ["low", "medium", "high"] as const satisfies readonly Tier[];

export const AUTO_START: Tier = "medium";

export function nextTier(tier: Tier, by: 1 | -1): Tier {
  return tiers[Math.min(tiers.length - 1, Math.max(0, tiers.indexOf(tier) + by))] ?? tier;
}

// Under the first rate, in frames a second, `auto` steps down; over the second it may step up.
// `best` is the fastest the monitor has seen: on a screen of 120 Hz, 60 is not all of it. The floor
// does not depend on it: a machine that is slow from its first frame has never shown a better rate,
// and would otherwise be measured against its own slowness.
export function steadyRates(best: number): [down: number, up: number] {
  return [45, Math.max(56, best * 0.93)];
}

// What a quality asks for, before the learner's own switches take from it.
const PLANS = {
  low: { dpr: 1, shadowMap: 512, contact: 0, occlusion: "none", lens: false },
  medium: { dpr: 1.5, shadowMap: 1024, contact: 256, occlusion: "half", lens: false },
  high: { dpr: 2, shadowMap: 2048, contact: 512, occlusion: "full", lens: true },
} as const;

const DISTANCES: Record<DrawDistance, number> = { near: 45, medium: 80, far: 140 };

export type RenderPlan = {
  // The canvas's pixel ratio may move between 1 and this.
  dpr: number;
  // The shadow map's side, 0 for no shadows; and the contact shadows'.
  shadowMap: number;
  contact: number;
  occlusion: "none" | "half" | "full";
  // Depth of field and grain.
  lens: boolean;
  antialias: boolean;
  far: number;
};

export function renderPlan(settings: PlaySettings, tier: Tier): RenderPlan {
  const plan = PLANS[tier];

  return {
    dpr: Math.min(plan.dpr, settings.dprLimit),
    shadowMap: settings.shadows ? plan.shadowMap : 0,
    contact: settings.shadows ? plan.contact : 0,
    occlusion: settings.effects ? plan.occlusion : "none",
    lens: settings.effects && plan.lens,
    antialias: settings.antialias,
    far: DISTANCES[settings.drawDistance],
  };
}

// The colours that carry meaning in a game: where to go, what can be moved, what to keep away
// from. Each also has a shape of its own in the scene, so colour is never the only sign. The two
// other schemes keep apart what a red-green or a blue-yellow colour blindness brings together.
export const SIGNALS: Record<ColourScheme, { goal: string; movable: string; gate: string }> = {
  standard: { goal: "#78945c", movable: "#e8b458", gate: "#e58870" },
  redGreen: { goal: "#2f6fa8", movable: "#f0c541", gate: "#c4601d" },
  blueYellow: { goal: "#178a78", movable: "#f3ece0", gate: "#c8424f" },
};

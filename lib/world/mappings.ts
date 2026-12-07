// What the scene shows for the state of a challenge. Pure, so it is tested in Node; every
// number is clamped, because a learner's page and code can produce anything.

import type { BlocksChallenge, LevelScene, Placement, WebChallenge } from "@/content/world-schema";
import type { MeasuredBox } from "@/lib/checks/measure";
import type { WorldCommand } from "@/lib/world/commands";
import type { PlankState, SceneState } from "@/lib/world/scene-state";

// How many CSS pixels of the learner's page make a metre of the scene.
export const PX_PER_METRE = 32;
const MAX_SIGN = 40;

const clampTo = (scene: LevelScene, metres: number) => Math.max(0, Math.min(metres, scene.gap + 2));

// A colour the browser computed, or null for none: a transparent background shows the default.
function colorOf(value: string): string | null {
  return value === "" || value === "transparent" || /^rgba\(.*,\s*0\)$/.test(value) ? null : value;
}

export function sceneFromBlocks(
  arrangement: readonly Placement[],
  challenge: BlocksChallenge,
  scene: LevelScene,
): Pick<SceneState, "planks"> {
  const [reference = []] = challenge.accepted;

  return {
    planks: Array.from({ length: scene.slots }, (_, index): PlankState => {
      if (index >= arrangement.length) return "missing";
      const placed = arrangement[index];
      const wanted = index < reference.length ? reference[index] : undefined;

      return wanted?.block === placed.block && wanted.depth === placed.depth ? "solid" : "cracked";
    }),
  };
}

export function sceneFromMeasure(
  measured: Readonly<Partial<Record<string, readonly MeasuredBox[]>>>,
  challenge: WebChallenge,
  scene: LevelScene,
): Partial<SceneState> {
  const { platform, stones, sign } = challenge.measure;
  const boxes = (selector: string | undefined) =>
    selector === undefined ? [] : (measured[selector] ?? []);
  const result: Partial<SceneState> = {};

  if (platform !== undefined) {
    const first = boxes(platform).at(0);
    result.platform =
      first && first.width > 0 && first.height > 0
        ? {
            width: clampTo(scene, first.width / PX_PER_METRE),
            depth: clampTo(scene, first.height / PX_PER_METRE),
            color: colorOf(first.backgroundColor),
            radius: clampTo(scene, first.borderRadius / PX_PER_METRE),
          }
        : null;
  }
  if (stones !== undefined) {
    const row = boxes(stones);
    const left = row.length > 0 ? Math.min(...row.map((item) => item.x)) : 0;
    result.stones = row.map((item) =>
      clampTo(scene, (item.x + item.width / 2 - left) / PX_PER_METRE),
    );
  }
  if (sign !== undefined) {
    const first = boxes(sign).at(0);
    result.sign = first && first.text !== "" ? first.text.slice(0, MAX_SIGN) : null;
  }

  return result;
}

export function sceneFromCommands(
  commands: readonly WorldCommand[],
  scene: LevelScene,
): Pick<SceneState, "planks" | "plankColors"> {
  const planks: PlankState[] = Array.from({ length: scene.slots }, () => "missing");
  const plankColors: (string | null)[] = Array.from({ length: scene.slots }, () => null);
  const lay = (index: number, color: string | null) => {
    if (!Number.isInteger(index) || index < 0 || index >= scene.slots) return;
    planks[index] = "solid";
    plankColors[index] = color;
  };

  for (const command of commands) {
    if (command.type === "plank") {
      lay(command.index, command.color);
    } else {
      const length = Math.min(Math.max(Math.round(command.length), 0), scene.slots);
      for (let index = 0; index < length; index++) lay(index, command.color);
    }
  }

  return { planks, plankColors };
}

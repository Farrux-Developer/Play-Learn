// The world API: what a level's JavaScript may call to change the scene. The calls are only
// recorded, in the runner worker, and the page replays them (lib/world/mappings.ts). Learners'
// code can pass anything, so only finite numbers and short strings are kept.

export type WorldCommand =
  | { type: "bridge"; length: number; color: string }
  | { type: "plank"; index: number; color: string | null };

export const MAX_COMMANDS = 100;
const MAX_COLOR_LENGTH = 40;

const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const colorOf = (value: unknown): string | null =>
  typeof value === "string" && value.length <= MAX_COLOR_LENGTH ? value : null;

export function createRecorder() {
  const commands: WorldCommand[] = [];
  const add = (command: WorldCommand) => {
    if (commands.length < MAX_COMMANDS) commands.push(command);
  };

  return {
    commands,
    api: {
      buildBridge(length: unknown, color: unknown): void {
        const kept = colorOf(color);
        if (finite(length) && kept !== null) add({ type: "bridge", length, color: kept });
      },
      placePlank(index: unknown, color?: unknown): void {
        if (finite(index)) add({ type: "plank", index, color: colorOf(color) });
      },
    },
  };
}

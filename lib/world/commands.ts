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

// Commands that went through learners' hands, kept only if they are commands: at most
// MAX_COMMANDS of them, each rebuilt from finite numbers and short strings. The page runs this on
// what the worker sends, because code in the worker can change any array there, `push` included.
export function sanitizeCommands(value: unknown): WorldCommand[] {
  const kept: WorldCommand[] = [];
  if (!Array.isArray(value)) return kept;
  const length = Math.min(value.length, MAX_COMMANDS);
  for (let index = 0; index < length; index++) {
    const command: unknown = value[index];
    if (typeof command !== "object" || command === null) continue;
    const fields = command as Record<string, unknown>;
    if (fields.type === "bridge") {
      const color = colorOf(fields.color);
      if (finite(fields.length) && color !== null) {
        kept[kept.length] = { type: "bridge", length: fields.length, color };
      }
    } else if (fields.type === "plank" && finite(fields.index)) {
      kept[kept.length] = { type: "plank", index: fields.index, color: colorOf(fields.color) };
    }
  }

  return kept;
}

// The world API for one run, and what it recorded. Only the API is the learner's: the list is
// read by the checks.
export function createRecorder() {
  const commands: WorldCommand[] = [];
  const add = (command: WorldCommand) => {
    // Not `push`: the learner's code may have replaced it.
    if (commands.length < MAX_COMMANDS) commands[commands.length] = command;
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

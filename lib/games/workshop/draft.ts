// A World Workshop mission's draft as text: what the learner set, placed, ordered or wrote, kept in
// the draft store between visits. Read defensively, as the text is whatever this browser saved: a
// value a slider does not offer, a piece off the deck or a block twice is left out, and the starter
// stands in for whatever is missing.

import { workshopMissions } from "@/content/games/workshop";
import {
  type BossMission,
  type Box,
  type CollidersMission,
  type InputScript,
  KNOB_VALUES,
  type OrderMission,
  type Piece,
  type PipelineStage,
  type PlaceMission,
  type Settings,
  type ShaderMission,
  type TuneMission,
  type WorkshopLevel,
  pieceKinds,
  pipelineStages,
  sceneryGroups,
} from "@/content/workshop-schema";
import { type Cell, sharedKnobs } from "@/lib/games/workshop/share";
import { isRecord } from "@/lib/progress/data";

export const workshopDraftKey = (missionId: string) => `workshop:${missionId}`;

function read(saved: string | undefined): unknown {
  if (saved === undefined) return undefined;
  try {
    return JSON.parse(saved);
  } catch {
    return undefined;
  }
}

export function parseSettings(mission: TuneMission, saved: string | undefined): Settings {
  const value = read(saved);
  if (!isRecord(value)) return mission.starter;

  return {
    ...mission.starter,
    ...Object.fromEntries(
      mission.knobs.flatMap((knob) => {
        const set = value[knob];

        return typeof set === "number" && KNOB_VALUES[knob].includes(set) ? [[knob, set]] : [];
      }),
    ),
  };
}

export function parseOrder(
  mission: OrderMission,
  saved: string | undefined,
): readonly PipelineStage[] {
  const value = read(saved);
  if (!Array.isArray(value)) return mission.starter;
  const order = value.flatMap((item) => pipelineStages.find((stage) => stage === item) ?? []);

  return order.length === pipelineStages.length && new Set(order).size === order.length
    ? order
    : mission.starter;
}

const isWhole = (value: unknown, under: number): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < under;

// The pieces on a grid of `width` by `height` cells, one to a cell.
function piecesOf(
  value: unknown,
  { width, height }: Pick<WorkshopLevel, "width" | "height">,
): Piece[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const taken = new Set<string>();

  return value.flatMap((item: unknown): Piece[] => {
    if (!isRecord(item) || !isWhole(item.column, width) || !isWhole(item.row, height)) return [];
    const kind = pieceKinds.find((known) => known === item.kind);
    const turn = ([0, 1, 2, 3] as const).find((known) => known === item.turn) ?? 0;
    const key = `${String(item.column)}:${String(item.row)}`;
    if (!kind || taken.has(key)) return [];
    taken.add(key);

    return [{ kind, column: item.column, row: item.row, turn }];
  });
}

export const parsePieces = (mission: PlaceMission, saved: string | undefined): readonly Piece[] =>
  piecesOf(read(saved), mission.level)?.slice(0, mission.limit) ?? mission.starter;

export function parseShader(
  mission: ShaderMission,
  saved: string | undefined,
): ShaderMission["starter"] {
  const value = read(saved);
  if (!isRecord(value)) return mission.starter;

  return {
    source: typeof value.source === "string" ? value.source : mission.starter.source,
    light: KNOB_VALUES.light.find((light) => light === value.light) ?? mission.starter.light,
  };
}

function boxOf(value: unknown): Box | undefined {
  if (!isRecord(value)) return undefined;
  const { left, right, bottom, top } = value;
  const numbers = [left, right, bottom, top];
  if (!numbers.every((edge) => typeof edge === "number" && Number.isFinite(edge))) return undefined;
  const box = { left, right, bottom, top } as Box;

  return box.left < box.right && box.bottom < box.top ? box : undefined;
}

export function parseColliders(
  mission: CollidersMission,
  saved: string | undefined,
): CollidersMission["starter"] {
  const value = read(saved);
  if (!isRecord(value)) return mission.starter;
  const boxes: unknown[] = Array.isArray(value.colliders) ? value.colliders : [];

  return {
    colliders: mission.starter.colliders.map((box, index) => boxOf(boxes[index]) ?? box),
    pieces: piecesOf(value.pieces, mission.level)?.slice(0, mission.missing) ?? [],
  };
}

// The boss's whole draft: the game on the deck and whose settings it plays by, then the defence.
export type BossDraft = BossMission["starter"] & {
  readonly name: string;
  readonly pieces: readonly Piece[];
  readonly start: Cell | undefined;
  readonly flag: Cell | undefined;
  // Whether it plays by what the learner set in the stations, or by the Earth's settings.
  readonly isOwn: boolean;
  // The learner's last run that reached the flag, in this game as it is.
  readonly script: InputScript | null;
};

// A run is kept as pairs: a tick, and the keys held from it on as bits.
export const packScript = (script: InputScript | null) =>
  script?.map(({ tick, keys }) => [
    tick,
    (keys.left ? 1 : 0) + (keys.right ? 2 : 0) + (keys.jump ? 4 : 0),
  ]);

function scriptOf(value: unknown): InputScript | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const script = value.flatMap((item: unknown) => {
    if (!Array.isArray(item)) return [];
    const [tick, bits] = item as unknown[];
    if (!isWhole(tick, 1e5) || !isWhole(bits, 8)) return [];

    return [{ tick, keys: { left: (bits & 1) > 0, right: (bits & 2) > 0, jump: (bits & 4) > 0 } }];
  });

  return script.length === value.length ? script : null;
}

const cellOf = (value: unknown, mission: BossMission): Cell | undefined =>
  isRecord(value) &&
  isWhole(value.column, mission.deck.columns) &&
  isWhole(value.row, mission.deck.rows)
    ? { column: value.column, row: value.row }
    : undefined;

export function parseBoss(mission: BossMission, saved: string | undefined): BossDraft {
  const value = read(saved);
  const record = isRecord(value) ? value : {};
  const chosen: unknown[] = Array.isArray(record.instanced) ? record.instanced : [];

  return {
    source: typeof record.source === "string" ? record.source : mission.starter.source,
    instanced: sceneryGroups.filter((group) => chosen.includes(group)),
    name: typeof record.name === "string" ? record.name : "",
    pieces:
      piecesOf(record.pieces, { width: mission.deck.columns, height: mission.deck.rows }) ?? [],
    start: cellOf(record.start, mission),
    flag: cellOf(record.flag, mission),
    isOwn: record.isOwn !== false,
    script: scriptOf(record.script),
  };
}

// The settings a published game plays by: what the learner left in each station's mission they have
// finished, and the Earth's in the rest. With `isOwn` off, the Earth's throughout.
export function settingsOfStations(
  isDone: (missionId: string) => boolean,
  drafts: Readonly<Partial<Record<string, string>>>,
  isOwn: boolean,
): Settings {
  const all = workshopMissions.reduce<Settings>(
    (settings, mission) =>
      mission.kind === "tune"
        ? {
            ...settings,
            ...mission.solution,
            ...(isOwn && isDone(mission.id)
              ? parseSettings(mission, drafts[workshopDraftKey(mission.id)])
              : {}),
          }
        : settings,
    {},
  );

  return Object.fromEntries(
    sharedKnobs.flatMap((knob) => (all[knob] === undefined ? [] : [[knob, all[knob]]])),
  );
}

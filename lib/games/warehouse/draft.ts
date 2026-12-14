// A floor mission's draft as text: what the learner placed, set and wrote, kept in the draft store
// between visits. Read defensively: the text is whatever this browser saved.

import type { FloorDraft } from "@/content/warehouse-schema";
import {
  type Field,
  type FieldValues,
  type Piece,
  type RouteRule,
  machineKinds,
} from "@/lib/games/warehouse/layout";
import type { FloorMission } from "@/lib/games/warehouse/shift";
import { methods } from "@/lib/games/warehouse/timeline";
import { isRecord } from "@/lib/progress/data";

export const warehouseDraftKey = (missionId: string) => `warehouse:${missionId}`;

export const serialiseDraft = (draft: FloorDraft) => JSON.stringify(draft);

function piecesOf(value: unknown): Piece[] | undefined {
  if (!Array.isArray(value)) return undefined;

  return value.flatMap((item: unknown): Piece[] => {
    if (!isRecord(item) || typeof item.pad !== "string") return [];
    const kind = machineKinds.find((known) => known === item.kind);

    return kind ? [{ pad: item.pad, kind }] : [];
  });
}

function routesOf(value: unknown): RouteRule[] | undefined {
  if (!Array.isArray(value)) return undefined;

  return value.flatMap((item: unknown): RouteRule[] => {
    if (!isRecord(item) || typeof item.path !== "string" || typeof item.to !== "string") return [];
    const method = methods.find((known) => known === item.method);

    return method ? [{ method, path: item.path, to: item.to }] : [];
  });
}

function valuesOf(value: unknown): FieldValues {
  if (!isRecord(value)) return {};
  const values: Record<string, FieldValues[string]> = {};
  for (const [id, set] of Object.entries(value)) {
    if (!isRecord(set)) continue;
    const routes = routesOf(set.routes);
    values[id] = {
      ...(typeof set.capacity === "number" ? { capacity: set.capacity } : {}),
      ...(typeof set.ttl === "number" ? { ttl: set.ttl } : {}),
      ...(routes ? { routes } : {}),
    };
  }

  return values;
}

// The draft as saved, the starter in place of whatever it does not say.
export function parseDraft(mission: FloorMission, saved: string | undefined): FloorDraft {
  const { starter } = mission;
  if (saved === undefined) return starter;
  let value: unknown;
  try {
    value = JSON.parse(saved);
  } catch {
    return starter;
  }
  if (!isRecord(value)) return starter;
  const code = Object.fromEntries(
    Object.entries(isRecord(value.code) ? value.code : {}).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );

  return {
    pieces: piecesOf(value.pieces) ?? starter.pieces,
    values: { ...starter.values, ...valuesOf(value.values) },
    code: { ...starter.code, ...code },
  };
}

export function withValue<Name extends Field>(
  draft: FloorDraft,
  id: string,
  field: Name,
  value: NonNullable<FieldValues[string][Name]>,
): FloorDraft {
  return {
    ...draft,
    values: { ...draft.values, [id]: { ...draft.values?.[id], [field]: value } },
  };
}

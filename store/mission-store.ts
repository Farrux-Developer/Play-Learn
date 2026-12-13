import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Completions, isRecord } from "@/lib/progress/data";
import { safeLocalStorage } from "@/lib/storage";

// The missions of a game done, in this browser only: one store per game, saved under
// `play-learn:<game>`. They are not facts of lib/progress and are never synced, as the games'
// design asks (docs/superpowers/specs/2026-12-11-redesign-design.md, sections 7 and 8).

// A mission done keeps a record: the first time it was won, and an excerpt of the learner's own
// solution at that moment, which the mission's tile shows.
type MissionRecord = { readonly at: string; readonly excerpt?: string };

export type MissionRecords = Readonly<Record<string, MissionRecord>>;

type MissionProgress = { done: MissionRecords };

type MissionState = MissionProgress & {
  // Records a mission won. The first win's time stays; an excerpt is kept from the first win
  // that brings one.
  finish: (missionId: string, excerpt?: string) => void;
};

// An excerpt is at most three lines of 60 characters: longer lines end in "…".
const EXCERPT_LINES = 3;
const EXCERPT_WIDTH = 60;

export function clipExcerpt(text: string): string | undefined {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "")
    .slice(0, EXCERPT_LINES)
    .map((line) =>
      line.length > EXCERPT_WIDTH ? `${line.slice(0, EXCERPT_WIDTH - 1).trimEnd()}…` : line,
    );

  return lines.length === 0 ? undefined : lines.join("\n");
}

// A time as it was saved: an ISO string (the form Coder City has kept since it shipped) or a
// number of milliseconds. Anything else is no time.
function timeOf(value: unknown): string | undefined {
  if (typeof value === "string") return Number.isNaN(Date.parse(value)) ? undefined : value;
  if (typeof value === "number" && Number.isFinite(value)) {
    const time = new Date(value);

    return Number.isNaN(time.getTime()) ? undefined : time.toISOString();
  }

  return undefined;
}

function recordOf(value: unknown): MissionRecord | undefined {
  if (!isRecord(value)) {
    const at = timeOf(value);

    return at === undefined ? undefined : { at };
  }
  const at = timeOf(value.at);
  if (at === undefined) return undefined;
  const excerpt = typeof value.excerpt === "string" ? clipExcerpt(value.excerpt) : undefined;

  return excerpt === undefined ? { at } : { at, excerpt };
}

// What a game's store saved, read defensively: only missions of the game (ids with its prefix),
// each a record, or the old form, a bare time, read as `{ at }`.
export function parseMissions(value: unknown, prefix: string): MissionProgress {
  if (!isRecord(value) || !isRecord(value.done)) return { done: {} };
  const done: Record<string, MissionRecord> = {};
  for (const [id, saved] of Object.entries(value.done)) {
    const record = id.startsWith(prefix) ? recordOf(saved) : undefined;
    if (record !== undefined) done[id] = record;
  }

  return { done };
}

// Two sets of records as one: a mission in both keeps the earlier time, and an excerpt if
// either has one (the earlier one's first).
export function mergeMissions(first: MissionRecords, second: MissionRecords): MissionRecords {
  const merged: Record<string, MissionRecord> = { ...first };
  for (const [id, record] of Object.entries(second)) {
    const other = Object.hasOwn(merged, id) ? merged[id] : undefined;
    if (other === undefined) {
      merged[id] = record;
      continue;
    }
    const [earlier, later] =
      Date.parse(record.at) < Date.parse(other.at) ? [record, other] : [other, record];
    const excerpt = earlier.excerpt ?? later.excerpt;
    merged[id] = excerpt === undefined ? { at: earlier.at } : { at: earlier.at, excerpt };
  }

  return merged;
}

// The records as completions (id to time), the form the lobby's rules and lib/progress read.
export function completionsOf(done: MissionRecords): Completions {
  return Object.fromEntries(Object.entries(done).map(([id, record]) => [id, record.at]));
}

export function missionStorageKey(game: string): string {
  return `play-learn:${game}`;
}

// One game's store. Its missions' ids start with `prefix` (by default `<game>-`); anything else
// saved under its key is dropped. Read after the first render, like every persisted store here
// (`persist.rehydrate()` in an effect); call its actions only from the browser.
export function createMissionStore(game: string, prefix = `${game}-`) {
  return create<MissionState>()(
    persist(
      (set) => ({
        done: {},
        finish: (missionId, excerpt) => {
          const clipped = excerpt === undefined ? undefined : clipExcerpt(excerpt);
          set((state) => {
            const known = Object.hasOwn(state.done, missionId) ? state.done[missionId] : undefined;
            if (known !== undefined && (known.excerpt !== undefined || clipped === undefined)) {
              return state;
            }
            const at = known?.at ?? new Date().toISOString();
            const record = clipped === undefined ? { at } : { at, excerpt: clipped };

            return { done: { ...state.done, [missionId]: record } };
          });
        },
      }),
      {
        name: missionStorageKey(game),
        version: 1,
        storage: safeLocalStorage(),
        skipHydration: true,
        partialize: ({ done }) => ({ done }),
        // What was saved, with anything won in this tab before it was read.
        merge: (persisted, current) => ({
          ...current,
          done: mergeMissions(parseMissions(persisted, prefix).done, current.done),
        }),
      },
    ),
  );
}

export type MissionStore = ReturnType<typeof createMissionStore>;

// Several games' stores read as one, for the lobby: undefined until every one of them has read
// localStorage, then all their records. `stores` must not change between renders.
function recordsSource(stores: readonly MissionStore[]) {
  let last: { parts: readonly MissionRecords[]; records: MissionRecords } | undefined;

  return {
    subscribe: (onChange: () => void) => {
      const stops = stores.flatMap((store) => [
        store.subscribe(onChange),
        store.persist.onFinishHydration(onChange),
      ]);

      return () => {
        for (const stop of stops) stop();
      };
    },
    read: (): MissionRecords | undefined => {
      if (!stores.every((store) => store.persist.hasHydrated())) return undefined;
      const parts = stores.map((store) => store.getState().done);
      if (last?.parts.length !== parts.length || last.parts.some((part, i) => part !== parts[i])) {
        last = { parts, records: Object.assign({}, ...parts) as MissionRecords };
      }

      return last.records;
    },
  };
}

const readNothing = () => undefined;

export function useMissionRecords(stores: readonly MissionStore[]): MissionRecords | undefined {
  const source = useMemo(() => recordsSource(stores), [stores]);

  return useSyncExternalStore(source.subscribe, source.read, readNothing);
}

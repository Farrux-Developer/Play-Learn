"use client";

import { Check, Crown } from "lucide-react";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { directionLook } from "@/components/tracks/direction-look";
import type { IslandSlug } from "@/lib/game/islands";
import { cn } from "@/lib/utils";
import type { MissionRecords } from "@/store/mission-store";

// Progress as tilework (docs/superpowers/specs/2026-12-11-redesign-design.md, section 8): one tile
// per mission of an island, its number in it, an outline until the mission is done, then a glazed tile
// in the island's colour with a tick. A tile keeps a record of the win, its date and an excerpt of the learner's own
// solution, which a small callout shows while the tile is hovered, focused or tapped. A mission
// won while the row is on screen is laid (`.tile-lay`, only for a visitor who has not asked for
// less motion). The same row serves the lobby's panel, a game's HUD and its list of missions.

export type TileMission = {
  readonly id: string;
  readonly title: string;
  // Missions of one world share a group; a new group starts after a little more room.
  readonly group?: string;
};

const monthKeys = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

// A record's day in this browser's time zone, as digits and the month's key: Chrome has no Uzbek
// data for Intl, so the words of the date come from the messages.
function dayOf(at: string) {
  const date = new Date(at);

  return {
    day: String(date.getDate()),
    month: monthKeys[date.getMonth()],
    year: String(date.getFullYear()),
  };
}

// "03": a mission's place, as the HUD writes it.
const place = (index: number) => String(index + 1).padStart(2, "0");

export function TileRow({
  island,
  missions,
  records,
  boss,
  current,
  onPick,
  label,
  className,
}: {
  island: IslandSlug;
  missions: readonly TileMission[];
  // The island's records; undefined until this browser's store has been read.
  records: MissionRecords | undefined;
  // The boss's mission: its tile has a crown.
  boss?: string;
  // The mission in play.
  current?: string;
  // Given, a tile opens its mission; without, a tile only shows its record.
  onPick?: (index: number) => void;
  // The row's name; "Missions" by default.
  label?: string;
  className?: string;
}) {
  const t = useTranslations("GameKit");
  const id = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>();
  // The missions already done when the records were first read: only a later win is laid.
  const [laidBefore, setLaidBefore] = useState<ReadonlySet<string>>();
  if (laidBefore === undefined && records !== undefined) {
    setLaidBefore(new Set(Object.keys(records)));
  }

  const recordOf = (missionId: string) =>
    records !== undefined && Object.hasOwn(records, missionId) ? records[missionId] : undefined;
  const done = missions.filter((mission) => recordOf(mission.id) !== undefined).length;
  const activeIndex = missions.findIndex((mission) => mission.id === active);
  const activeMission = activeIndex < 0 ? undefined : missions[activeIndex];
  const activeRecord = activeMission === undefined ? undefined : recordOf(activeMission.id);

  const dateOf = (at: string) => {
    const { day, month, year } = dayOf(at);

    return t("recordDate", { day, month: t(`months.${month}`), year });
  };

  // The callout stands under the row, its middle under the tile's where the row has room.
  useLayoutEffect(() => {
    const row = rowRef.current;
    const callout = calloutRef.current;
    if (row === null || callout === null || active === undefined) return;
    const tile = row.querySelector<HTMLElement>(`[data-tile="${CSS.escape(active)}"]`);
    if (tile === null) return;
    const rowBox = row.getBoundingClientRect();
    const tileBox = tile.getBoundingClientRect();
    const middle = tileBox.left - rowBox.left + tileBox.width / 2;
    const left = Math.min(
      Math.max(middle - callout.offsetWidth / 2, 0),
      Math.max(rowBox.width - callout.offsetWidth, 0),
    );
    callout.style.transform = `translateX(${String(Math.round(left))}px)`;
  }, [active]);

  const leave = (missionId: string) => {
    setActive((shown) => (shown === missionId ? undefined : shown));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") setActive(undefined);
  };

  return (
    <div
      ref={rowRef}
      className={cn("relative", directionLook(island).dir, className)}
      onKeyDown={onKeyDown}
    >
      <ol
        aria-label={label ?? t("tiles")}
        aria-describedby={`${id}-summary`}
        aria-busy={records === undefined}
        className="flex flex-wrap items-center"
        data-testid="tile-row"
      >
        {missions.map((mission, index) => {
          const record = recordOf(mission.id);
          const isDone = record !== undefined;
          const isBoss = mission.id === boss;
          const isCurrent = mission.id === current;
          const isLaid = isDone && laidBefore !== undefined && !laidBefore.has(mission.id);
          const startsGroup = index > 0 && mission.group !== missions[index - 1].group;
          return (
            <li key={mission.id} className={cn(startsGroup && "ms-3")}>
              <button
                type="button"
                data-tile={mission.id}
                data-done={isDone}
                aria-current={isCurrent ? "step" : undefined}
                aria-describedby={isDone ? `${id}-record-${String(index)}` : undefined}
                onClick={() => {
                  setActive(mission.id);
                  onPick?.(index);
                }}
                onFocus={() => {
                  setActive(mission.id);
                }}
                onBlur={() => {
                  leave(mission.id);
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(mission.id);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") leave(mission.id);
                }}
                className={cn("grid size-11 place-items-center rounded-sm")}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative grid size-8 place-items-center rounded-sm border text-sm font-medium tabular-nums",
                    isDone
                      ? "border-dir-ink bg-dir/20 shadow-clay"
                      : "border-muted-foreground bg-background",
                    isCurrent && "border-2 border-wood bg-accent",
                    isLaid && "tile-lay",
                  )}
                >
                  {isBoss ? <Crown className="size-4" /> : index + 1}
                  {isDone && (
                    <Check
                      strokeWidth={3}
                      className="absolute -top-1 -right-1 size-3.5 rounded-xs bg-success p-0.5 text-background"
                    />
                  )}
                </span>
                <span className="sr-only">
                  {isBoss
                    ? t("bossTile", { title: mission.title })
                    : t("tile", { number: index + 1, title: mission.title })}
                  {isDone && `, ${t("tileDone")}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p id={`${id}-summary`} hidden>
        {t("tilesDone", { done, total: missions.length })}
      </p>
      {missions.map((mission, index) => {
        const record = recordOf(mission.id);
        if (record === undefined) return null;
        return (
          <p key={mission.id} id={`${id}-record-${String(index)}`} hidden>
            {dateOf(record.at)}
            {record.excerpt !== undefined && `. ${t("recordExcerpt")}: ${record.excerpt}`}
          </p>
        );
      })}
      {activeMission !== undefined && (
        // What the descriptions above say, drawn: hidden from assistive technology, which reads
        // the tile's own description instead.
        <div
          ref={calloutRef}
          aria-hidden="true"
          className="appear pointer-events-none absolute top-full left-0 z-20 mt-1 flex w-max max-w-full flex-col gap-2 rounded-sm border bg-popover p-3 text-sm text-popover-foreground shadow-lifted"
        >
          <p className="flex items-baseline gap-2">
            <span className="text-label text-muted-foreground tabular-nums">
              {place(activeIndex)}
            </span>
            <span className="font-medium">{activeMission.title}</span>
          </p>
          {activeRecord === undefined ? (
            <p className="text-xs text-muted-foreground">{t("notDone")}</p>
          ) : (
            <>
              <p className="text-xs text-muted-foreground tabular-nums">
                {dateOf(activeRecord.at)}
              </p>
              {activeRecord.excerpt !== undefined && (
                <figure className="flex flex-col gap-1">
                  <figcaption className="text-label text-muted-foreground uppercase">
                    {t("recordExcerpt")}
                  </figcaption>
                  <pre className="overflow-x-auto rounded-xs bg-muted px-2 py-1.5 font-mono text-xs leading-5">
                    <code>{activeRecord.excerpt}</code>
                  </pre>
                </figure>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

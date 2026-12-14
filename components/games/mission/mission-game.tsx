"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { type MissionGameId, useGameWords } from "@/components/games/mission/use-game-words";
import { TileRow } from "@/components/games/tile-row";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import type { IslandSlug } from "@/lib/game/islands";
import { openingStage } from "@/lib/games/clock";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";
import { useGameSettings } from "@/store/game-settings-store";
import type { MissionStore } from "@/store/mission-store";

type MissionItem = {
  readonly id: string;
  readonly title: string;
  // The name of the mission's world or station: its tiles stand together.
  readonly group: string;
};

// What a mission in play gets from its game.
export type MissionPlayContext = {
  index: number;
  // The next mission's index, unless this is the last.
  next: number | undefined;
  onPick: (index: number) => void;
  onWon: (excerpt?: string) => void;
  // Forgets the drafts kept under these keys and starts the mission afresh.
  onStartOver: (drafts: readonly string[]) => void;
};

// The mission asked for in the address (`?stage=N`, from 1), read once in the browser.
function requestedMission(): string | null {
  return typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("stage");
}

type MissionGameProps = {
  game: MissionGameId;
  island: IslandSlug;
  missions: readonly MissionItem[];
  boss: string;
  store: MissionStore;
  // The first mission's briefing, which the page arrives with.
  opening: ReactNode;
  children: (context: MissionPlayContext) => ReactNode;
};

// A game of missions: the row of tiles, which mission is in play (the one the address names, else
// the first not done), and what is kept of a win, in this browser only. Neuro-Forest,
// Warehouse-Server and World Workshop run in it; Coder City came before it and has its own.
export function MissionGame({
  game,
  island,
  missions,
  boss,
  store,
  opening,
  children,
}: MissionGameProps) {
  const t = useGameWords(game);
  const tKit = useTranslations("GameKit");
  const isHydrated = useHydrated(store);
  const done = store((state) => state.done);
  const finish = store((state) => state.finish);
  const [requested] = useState(requestedMission);
  const [chosen, setChosen] = useState<number>();
  // A new round mounts the mission afresh, after "Start over".
  const [round, setRound] = useState(0);
  // How often the learner has moved to another mission: its title takes the focus once it is shown.
  const [moves, setMoves] = useState(0);

  // Both are this browser's own: read after the first render.
  useEffect(() => {
    void store.persist.rehydrate();
    void useGameSettings.persist.rehydrate();
  }, [store]);

  useEffect(() => {
    if (moves > 0) document.getElementById("mission-title")?.focus();
  }, [moves]);

  const unfinished = missions.findIndex(({ id }) => !Object.hasOwn(done, id));
  const opens = openingStage(
    requested,
    unfinished < 0 ? undefined : unfinished + 1,
    missions.length,
  );
  // Once the game has opened, a win must not move it on by itself.
  const [opened, setOpened] = useState<number>();
  if (isHydrated && opened === undefined) setOpened(opens - 1);
  const index = chosen ?? opened;

  if (index === undefined) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton aria-hidden="true" className="h-24 rounded-tile" />
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Skeleton
            aria-hidden="true"
            className="mx-auto aspect-[16/10] w-full max-w-[calc(160svh-8.8rem)] rounded-tile"
          />
          <section aria-labelledby="mission-title" className={cardVariants()}>
            {opening}
          </section>
        </div>
      </div>
    );
  }

  const goTo = (next: number) => {
    setChosen(next);
    setRound((value) => value + 1);
    setMoves((value) => value + 1);
    window.history.replaceState(null, "", `${window.location.pathname}?stage=${String(next + 1)}`);
  };
  const mission = missions[index];
  const won = missions.filter(({ id }) => Object.hasOwn(done, id)).length;

  return (
    <div className="flex flex-col gap-4" data-testid={`${game}-game`} data-mission={mission.id}>
      <div
        data-testid="mission-hud"
        className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-2")}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="text-sm font-medium">{mission.group}</p>
          <p className="text-sm text-muted-foreground tabular-nums">
            {tKit("tilesDone", { done: won, total: missions.length })}
          </p>
        </div>
        <TileRow
          island={island}
          missions={missions}
          records={done}
          boss={boss}
          current={mission.id}
          onPick={goTo}
          label={t("hudLabel")}
        />
      </div>
      <div key={`${mission.id}-${String(round)}`}>
        {children({
          index,
          next: index + 1 < missions.length ? index + 1 : undefined,
          onPick: goTo,
          onWon: (excerpt) => {
            finish(mission.id, excerpt);
          },
          onStartOver: (drafts) => {
            const { clearDraft } = useDraftStore.getState();
            for (const key of drafts) clearDraft(key);
            setRound((value) => value + 1);
          },
        })}
      </div>
    </div>
  );
}

"use client";

import { Bug } from "lucide-react";
import dynamic from "next/dynamic";
import { Gamepad2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { Fragment, type ReactNode, useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { type MissionGameId, useGameWords } from "@/components/games/mission/use-game-words";
import {
  type BriefingWords,
  MissionBriefing,
  MissionSteps,
} from "@/components/games/mission-briefing";
import type { StepWords } from "@/components/games/mission/use-steps";
import { TileRow } from "@/components/games/tile-row";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import type { IslandSlug } from "@/lib/game/islands";
import { openingStage } from "@/lib/games/clock";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";
import { useGameSettings } from "@/store/game-settings-store";
import type { MissionStore } from "@/store/mission-store";

const IslandRace = dynamic(() => import("@/components/games/race/island-race"), {
  ssr: false,
  loading: () => <Skeleton className="h-[55svh] rounded-tile" />,
});

type MissionItem = {
  readonly id: string;
  readonly title: string;
  // The name of the mission's world or station: its tiles stand together.
  readonly group: string;
  // Where it stands: "Mission 3 · Ruins".
  readonly label: string;
  readonly words: BriefingWords;
  readonly steps: StepWords;
  readonly isBug: boolean;
};

// What a mission in play gets from its game.
export type MissionPlayContext = {
  solo: boolean;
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
  children: (context: MissionPlayContext) => ReactNode;
};

// A game of missions: the row of tiles, which mission is in play (the one the address names, else
// the first not done), and what is kept of a win, in this browser only. All four games run in it.
export function MissionGame({ game, island, missions, boss, store, children }: MissionGameProps) {
  const t = useGameWords(game);
  const tKit = useTranslations("GameKit");
  const isHydrated = useHydrated(store);
  const done = store((state) => state.done);
  const finish = store((state) => state.finish);
  const [requested] = useState(requestedMission);
  const [race, setRace] = useState(requested === null);
  const [chosen, setChosen] = useState<number>();
  // A new round mounts the mission afresh, after "Start over".
  const [round, setRound] = useState(0);
  const [solo, setSolo] = useState(false);
  // How often the learner has moved to another mission: its title takes the focus once it is shown.
  const [showMap, setShowMap] = useState(false);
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

  const goTo = (next: number) => {
    setShowMap(false);
    setChosen(next);
    setRound((value) => value + 1);
    setMoves((value) => value + 1);
    window.history.replaceState(null, "", `${window.location.pathname}?stage=${String(next + 1)}`);
  };
  // Until what is saved has been read, the page stands as it arrived: at the first mission.
  const shown = missions[index ?? 0];
  const study = () => {
    setRace(false);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + "?stage=" + String((index ?? 0) + 1),
    );
  };
  const guided = !solo && (index ?? 0) === 0;
  const won = missions.filter(({ id }) => Object.hasOwn(done, id)).length;

  return (
    <div
      className="flex flex-col gap-3"
      data-testid={`${game}-game`}
      data-mission={index === undefined ? undefined : shown.id}
    >
      {index !== undefined && (
        <div className="flex gap-2">
          <Button
            size="touch"
            variant={race ? "default" : "outline"}
            aria-pressed={race}
            onClick={() => {
              setRace(true);
              window.history.replaceState(null, "", window.location.pathname);
            }}
          >
            <Gamepad2 aria-hidden />
            {tKit("raceTab")}
          </Button>
          <Button
            size="touch"
            variant={!race ? "default" : "outline"}
            aria-pressed={!race}
            onClick={study}
          >
            <BookOpen aria-hidden />
            {tKit("lessonsTab")}
          </Button>
        </div>
      )}
      {index !== undefined && race ? (
        <IslandRace island={island} study={study} />
      ) : (
        <>
          <div
            data-testid="mission-hud"
            className={cn(
              cardVariants({ padding: "none" }),
              "flex flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5",
            )}
          >
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={solo}
                onChange={(event) => {
                  setSolo(event.target.checked);
                }}
                className="size-5 accent-current"
              />
              {tKit("solo")}
            </label>
            <button
              type="button"
              aria-expanded={showMap}
              className="ml-auto min-h-11 text-sm font-medium underline underline-offset-4 lg:hidden"
              onClick={() => {
                setShowMap(!showMap);
              }}
            >
              {tKit("tilesDone", { done: won, total: missions.length })}
            </button>
            <TileRow
              className={showMap ? undefined : "hidden lg:block"}
              island={island}
              missions={missions}
              records={done}
              boss={boss}
              current={shown.id}
              onPick={goTo}
              label={t("hudLabel")}
            />
            <p className="ml-auto hidden text-sm text-muted-foreground tabular-nums lg:block">
              {tKit("tilesDone", { done: won, total: missions.length })}
            </p>
          </div>
          {/* What the page arrives with stays: the text is drawn once, and nothing moves when the mission
          takes the skeleton's place. */}
          <div
            aria-busy={index === undefined}
            className="grid items-start gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_auto_1fr]"
          >
            <MissionSteps
              steps={
                guided ? { act: tKit(`${game}Act`), watch: tKit(`${game}Watch`) } : shown.steps
              }
              className={cn(
                "order-2 lg:order-none lg:col-span-2 lg:row-start-1",
                guided && "max-lg:sr-only",
              )}
            />
            <section
              aria-labelledby="mission-title"
              className={cn(
                cardVariants({ padding: "compact" }),
                "order-1 lg:col-start-2 lg:row-start-2",
              )}
            >
              <MissionBriefing
                words={guided ? { ...shown.words, goal: tKit(`${game}Goal`) } : shown.words}
                label={shown.label}
                badge={shown.isBug ? { text: t("bug"), icon: Bug } : undefined}
              />
            </section>
            {index === undefined ? (
              <Skeleton
                aria-hidden="true"
                className="order-3 mx-auto aspect-[16/10] w-full max-w-[calc(160svh-8.8rem)] rounded-tile lg:col-start-1 lg:row-span-2 lg:row-start-2"
              />
            ) : (
              <Fragment key={`${shown.id}-${String(round)}`}>
                {children({
                  solo,
                  index,
                  next: index + 1 < missions.length ? index + 1 : undefined,
                  onPick: goTo,
                  onWon: (excerpt) => {
                    finish(shown.id, excerpt);
                  },
                  onStartOver: (drafts) => {
                    const { clearDraft } = useDraftStore.getState();
                    for (const key of drafts) clearDraft(key);
                    setRound((value) => value + 1);
                  },
                })}
              </Fragment>
            )}
          </div>
        </>
      )}
    </div>
  );
}

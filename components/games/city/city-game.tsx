"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { CityHud } from "@/components/games/city/city-hud";
import { MissionBriefing } from "@/components/games/mission-briefing";
import { MissionPlay, cityDraftKey, editedParts } from "@/components/games/city/mission-play";
import { Skeleton } from "@/components/ui/skeleton";
import type { CityWords } from "@/content/city-schema";
import { cityMissionIds, cityMissions } from "@/content/games/city";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";
import { firstUnfinishedMission } from "@/lib/games/city/progress";
import { openingStage } from "@/lib/games/clock";
import { useCityStore } from "@/store/city-store";
import { useDraftStore } from "@/store/draft-store";
import { useGameSettings } from "@/store/game-settings-store";
import { completionsOf } from "@/store/mission-store";

// The mission asked for in the address (`?stage=N`, from 1), read once in the browser.
function requestedMission(): string | null {
  return typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("stage");
}

// Coder City, the Web island's game: sixteen missions in four worlds and the Chaos Troll. It opens on
// the mission the address names, else the first not done. A mission done is kept in this browser
// (store/city-store.ts).
export function CityGame({ words }: { words: CityWords }) {
  const t = useTranslations("Game.city");
  const isHydrated = useHydrated(useCityStore);
  const done = useCityStore((state) => state.done);
  const finish = useCityStore((state) => state.finish);
  const effects = useGameSettings((state) => state.effects);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [requested] = useState(requestedMission);
  const [chosen, setChosen] = useState<number>();
  // A new round mounts the mission afresh, after "Start over".
  const [round, setRound] = useState(0);
  // Set when the learner moves to another mission: its title takes the focus once it is shown.
  const focusTitle = useRef(false);

  // Both are this browser's own: read after the first render.
  useEffect(() => {
    void useCityStore.persist.rehydrate();
    void useGameSettings.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (!focusTitle.current) return;
    focusTitle.current = false;
    document.getElementById("mission-title")?.focus();
  }, [chosen, round]);

  const index =
    chosen ??
    (isHydrated
      ? openingStage(
          requested,
          firstUnfinishedMission(completionsOf(done), cityMissionIds),
          cityMissions.length,
        ) - 1
      : undefined);
  const mission = cityMissions[index ?? 0];
  const labelOf = (at: number) => {
    const target = cityMissions[at];
    return target.world === "boss"
      ? t("bossLabel")
      : t("mission", { number: at + 1, world: t(`worlds.${target.world}`) });
  };

  const goTo = (next: number) => {
    setChosen(next);
    setRound((value) => value + 1);
    focusTitle.current = true;
    window.history.replaceState(null, "", `${window.location.pathname}?stage=${String(next + 1)}`);
  };

  const startOver = () => {
    const { clearDraft } = useDraftStore.getState();
    for (const part of editedParts(mission)) clearDraft(cityDraftKey(mission.id, part));
    setRound((value) => value + 1);
  };

  if (index === undefined) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <Skeleton aria-hidden="true" className="h-28 rounded-tile" />
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Skeleton
            aria-hidden="true"
            className="mx-auto aspect-[16/10] w-full max-w-[calc(160svh-8.8rem)] rounded-tile"
          />
          <section aria-labelledby="mission-title" className={cardVariants()}>
            <MissionBriefing words={words[mission.id]} label={labelOf(0)} />
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4" data-testid="city-game" data-mission={mission.id}>
      <CityHud
        missions={cityMissions}
        words={words}
        current={index}
        isDone={(id) => Object.hasOwn(done, id)}
        onPick={goTo}
      />
      <MissionPlay
        key={`${mission.id}-${String(round)}`}
        mission={mission}
        words={words[mission.id]}
        label={labelOf(index)}
        hasEffects={effects ?? !prefersReducedMotion}
        onWon={() => {
          finish(mission.id);
        }}
        next={index + 1 < cityMissions.length ? index + 1 : undefined}
        onPick={goTo}
        onStartOver={startOver}
      />
    </div>
  );
}

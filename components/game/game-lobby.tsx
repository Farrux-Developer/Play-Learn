"use client";

import { Award, BookOpen, Hammer } from "lucide-react";
import { useTranslations } from "next-intl";
import { type SyntheticEvent, useCallback, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { IslandCarousel } from "@/components/game/island-carousel";
import { IslandInfo } from "@/components/game/island-info";
import { StagePicker } from "@/components/game/stage-picker";
import { CourseLink } from "@/components/tracks/course-link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "@/i18n/navigation";
import { firstUnfinishedStage, recommendedIsland, summaryOf } from "@/lib/game/carousel";
import type { IslandSlug } from "@/lib/game/islands";
import { badges } from "@/lib/game/rewards";
import { gamePath, hasGame } from "@/lib/games/islands";
import { loadGame } from "@/lib/games/registry";
import { GAME_LEVEL_XP, HINT_PENALTY } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useGameSettings } from "@/store/game-settings-store";
import { useProgressStore } from "@/store/progress-store";

const PLAY_BUTTON_ID = "quest-play";

// What the lobby knows of an island: its name, its boss's, its stages' titles when it has a game,
// and its track, whose lessons the panel counts and to which an island without a game leads.
export type IslandOutline = {
  slug: IslandSlug;
  name: string;
  boss: string;
  stageTitles: readonly string[];
  track: { title: string; href: string; lessonIds: readonly string[] };
};

// Where the island is chosen, in a carousel. "Play" flies into the island and opens its game on
// the first stage not won, or asks which one when all are; an island whose game is still being
// built says so and leads to its lessons.
export function GameLobby({ islands }: { islands: readonly IslandOutline[] }) {
  const t = useTranslations("Game.lobby");
  const tc = useTranslations("Game.carousel");
  const tr = useTranslations("Game.rewards");
  const router = useRouter();
  const isHydrated = useHydrated(useProgressStore);
  const areSettingsRead = useHydrated(useGameSettings);
  const won = useProgressStore((state) => state.completedGameLevels);
  const lessonsDone = useProgressStore((state) => state.completedLessons);
  const chosenEffects = useGameSettings((state) => state.effects);
  const setEffects = useGameSettings((state) => state.setEffects);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [picked, setPicked] = useState<number>();
  const [isFlying, setFlying] = useState(false);
  const [isPicking, setPicking] = useState(false);
  // Where the flight leads once the camera has flown into the island.
  const destination = useRef<string | null>(null);

  // Before saved progress is read, the carousel shows the first island and recommends nothing.
  const recommended = isHydrated ? recommendedIsland(won) : undefined;
  const index =
    picked ??
    Math.max(
      islands.findIndex((outline) => outline.slug === recommended),
      0,
    );
  const island = islands.at(index) ?? islands.at(0);
  const summary = isHydrated && island ? summaryOf(won, island.slug) : undefined;
  const lessons =
    isHydrated && island
      ? {
          done: island.track.lessonIds.filter((id) => Object.hasOwn(lessonsDone, id)).length,
          total: island.track.lessonIds.length,
        }
      : undefined;
  const lockedByName = summary?.lockedBy
    ? islands.find((outline) => outline.slug === summary.lockedBy)?.name
    : undefined;
  const nextStage = island && isHydrated ? firstUnfinishedStage(won, island.slug) : 1;
  const hasEffects = chosenEffects ?? !prefersReducedMotion;
  const isPlayable = island !== undefined && hasGame(island.slug);
  const isReady = isHydrated && areSettingsRead;

  const onFlown = useCallback(() => {
    const path = destination.current;
    destination.current = null;
    if (path !== null) router.push(path);
  }, [router]);

  // The settings are this browser's preference: read them after the first render.
  useEffect(() => {
    void useGameSettings.persist.rehydrate();
  }, []);

  if (!island) return null;

  // The game's chunk and page are fetched as soon as the learner reaches for "Play".
  const preload = () => {
    if (!hasGame(island.slug)) return;
    void loadGame(island.slug).catch(() => undefined);
    router.prefetch(gamePath(island.slug));
  };

  // The camera flies into the island, then the game's page opens.
  const begin = (stage: number) => {
    if (!hasGame(island.slug)) return;
    setPicking(false);
    destination.current = gamePath(island.slug, stage);
    setFlying(true);
  };

  const start = (event: SyntheticEvent) => {
    event.preventDefault();
    if (lockedByName !== undefined || !isPlayable) return;
    if (nextStage === undefined) setPicking(true);
    else begin(nextStage);
  };

  const playHint =
    !isHydrated || lockedByName !== undefined || !isPlayable
      ? ""
      : nextStage === undefined
        ? tc("allWon")
        : nextStage > 1
          ? tc("startsAt", { stage: nextStage })
          : "";

  return (
    <form className="flex flex-col gap-4" aria-busy={!isReady} onSubmit={start}>
      <section
        aria-labelledby="quest-island-title"
        className={cn(cardVariants(), "flex flex-col gap-4")}
      >
        <h2 id="quest-island-title" className="text-lg">
          {tc("title")}
        </h2>
        <IslandCarousel
          islands={islands}
          index={index}
          onIndexChange={(next) => {
            setPicked(next);
          }}
          labelledBy="quest-island-title"
          hasEffects={hasEffects}
          isFlying={isFlying}
          onFlown={onFlown}
        />
        <IslandInfo
          slug={island.slug}
          name={island.name}
          boss={island.boss}
          summary={summary}
          lessons={lessons}
          isRecommended={recommended === island.slug}
          lockedByName={lockedByName}
        />
        {isPlayable ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button
              id={PLAY_BUTTON_ID}
              type="submit"
              size="touch"
              className="px-6 text-base"
              disabled={!isReady || isFlying || lockedByName !== undefined}
              onPointerEnter={preload}
              onFocus={preload}
            >
              {t("play")}
            </Button>
            <p className="min-w-0 text-sm text-muted-foreground empty:hidden">{playHint}</p>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <p data-testid="island-soon" className="flex items-center gap-2 text-sm font-medium">
              <Hammer aria-hidden="true" className="size-4 shrink-0" />
              {t("soon")}
            </p>
            <CourseLink
              href={island.track.href}
              className={cn(
                buttonVariants({ variant: "outline", size: "touch" }),
                "h-auto max-w-full py-2.5 whitespace-normal",
              )}
            >
              <BookOpen aria-hidden="true" className="size-4" />
              {t("toTrack", { track: island.track.title })}
            </CourseLink>
          </div>
        )}
        <p role="status" className="text-sm font-medium empty:hidden">
          {isFlying && t("loading")}
        </p>
      </section>

      <div className="flex flex-col gap-3">
        <ChoiceRow className="self-start">
          <input
            type="checkbox"
            checked={hasEffects}
            disabled={!areSettingsRead}
            aria-describedby="quest-effects-hint"
            onChange={(event) => {
              setEffects(event.target.checked);
            }}
            className={choiceInput}
          />
          {t("effects")}
        </ChoiceRow>
        <p id="quest-effects-hint" className="text-sm text-muted-foreground">
          {t("effectsHint")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("reward", { xp: GAME_LEVEL_XP, penalty: HINT_PENALTY })}
        </p>
      </div>

      <section
        aria-labelledby="quest-rewards-title"
        className={cn(cardVariants(), "flex flex-col gap-4")}
      >
        <h2 id="quest-rewards-title" className="text-lg">
          {tr("title")}
        </h2>
        {isHydrated ? (
          <ul aria-labelledby="quest-rewards-title" className="grid gap-2 sm:grid-cols-2">
            {badges(won).map((badge) => (
              <li
                key={badge.id}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-2xl border px-4 py-2 text-sm",
                  badge.isEarned ? "border-success/50 bg-success/10" : "text-muted-foreground",
                )}
              >
                <Award
                  aria-hidden="true"
                  className={cn("size-5 shrink-0", badge.isEarned && "text-success")}
                />
                <span>
                  {tr(`badge.${badge.id}`)}{" "}
                  <span className="sr-only">
                    ({badge.isEarned ? tr("earned") : tr("notEarned")})
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div aria-hidden="true" className="grid gap-2 *:h-11 sm:grid-cols-2">
            {badges({}).map((badge) => (
              <Skeleton key={badge.id} className="rounded-lg" />
            ))}
          </div>
        )}
      </section>

      {isPicking && (
        <StagePicker
          titles={island.stageTitles}
          onPick={begin}
          onClose={() => {
            setPicking(false);
          }}
        />
      )}
    </form>
  );
}

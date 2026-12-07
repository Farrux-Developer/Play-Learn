"use client";

import { Award, Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type SyntheticEvent, useCallback, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { GameStage, loadScene } from "@/components/game/game-stage";
import { IslandCarousel } from "@/components/game/island-carousel";
import { IslandInfo } from "@/components/game/island-info";
import { StagePicker } from "@/components/game/stage-picker";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Island } from "@/content/island-schema";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { IslandSlug } from "@/lib/game/biomes";
import { firstUnfinishedStage, recommendedIsland, summaryOf } from "@/lib/game/carousel";
import { loadIsland } from "@/lib/game/load-island";
import { badges, isPaintUnlocked, paintToWear, paints } from "@/lib/game/rewards";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGameSettings } from "@/store/game-settings-store";
import { useGameStore } from "@/store/game-store";
import { useProgressStore } from "@/store/progress-store";

const PLAY_BUTTON_ID = "quest-play";

// What the lobby knows of an island before a game loads it: its name, its boss's, and the ids of
// its track's lessons, whose progress the panel shows as a second line.
export type IslandOutline = {
  slug: IslandSlug;
  name: string;
  boss: string;
  lessonIds: readonly string[];
};

// Stands in for the choices of a group while saved progress is read.
function ChoicesSkeleton({ rows, className }: { rows: number; className: string }) {
  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="rounded-lg" />
      ))}
    </div>
  );
}

// Where a game is set up: the island, chosen in a carousel, the robot's paint and the effects.
// It holds no game: the game's scene loads when "Play" is pressed, or a little before, when it is
// hovered. "Play" starts the island's first unfinished stage, or asks which one when all are won.
export function GameLobby({ islands }: { islands: readonly IslandOutline[] }) {
  const t = useTranslations("Game.lobby");
  const tc = useTranslations("Game.carousel");
  const tr = useTranslations("Game.rewards");
  const locale = useLocale();
  const phase = useGameStore((state) => state.session.phase);
  const dispatch = useGameStore((state) => state.dispatch);
  const isHydrated = useHydrated(useProgressStore);
  const areSettingsRead = useHydrated(useGameSettings);
  const won = useProgressStore((state) => state.completedGameLevels);
  const lessonsDone = useProgressStore((state) => state.completedLessons);
  const chosenPaint = useGameSettings((state) => state.paint);
  const chosenEffects = useGameSettings((state) => state.effects);
  const setPaint = useGameSettings((state) => state.setPaint);
  const setEffects = useGameSettings((state) => state.setEffects);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [picked, setPicked] = useState<number>();
  const [loaded, setLoaded] = useState<Island>();
  const [status, setStatus] = useState<"idle" | "loading" | "no-webgl" | "failed">("idle");
  const [isFlying, setFlying] = useState(false);
  const [isPicking, setPicking] = useState(false);
  const wasPlaying = useRef(false);
  // Resolves when the camera has flown into the island: the game starts after that.
  const flown = useRef<(() => void) | null>(null);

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
          done: island.lessonIds.filter((id) => Object.hasOwn(lessonsDone, id)).length,
          total: island.lessonIds.length,
        }
      : undefined;
  const lockedByName = summary?.lockedBy
    ? islands.find((outline) => outline.slug === summary.lockedBy)?.name
    : undefined;
  const nextStage = island && isHydrated ? firstUnfinishedStage(won, island.slug) : 1;
  const paint = paintToWear(won, chosenPaint);
  const hasEffects = chosenEffects ?? !prefersReducedMotion;
  const isInLobby = phase === "lobby";
  const isReady = isHydrated && areSettingsRead;

  const onFlown = useCallback(() => {
    flown.current?.();
    flown.current = null;
  }, []);

  // The settings are this browser's preference: read them after the first render.
  useEffect(() => {
    void useGameSettings.persist.rehydrate();
  }, []);

  // Leaving a game puts focus back where it started: on "Play".
  useEffect(() => {
    if (isInLobby && wasPlaying.current) document.getElementById(PLAY_BUTTON_ID)?.focus();
    wasPlaying.current = !isInLobby;
  }, [isInLobby]);

  // A game left by navigating away is over: the next visit starts in the lobby.
  useEffect(
    () => () => {
      useGameStore.getState().dispatch({ type: "quit" });
    },
    [],
  );

  if (!island) return null;
  if (!isInLobby && loaded)
    return <GameStage island={loaded} paint={paint} hasEffects={hasEffects} />;

  // The scene and the island are fetched as soon as the learner reaches for "Play".
  const preload = () => {
    void loadScene().catch(() => undefined);
    void loadIsland(locale, island.slug).catch(() => undefined);
  };

  // The camera flies into the island while the island and the game's scene load.
  const begin = (stage: number) => {
    setPicking(false);
    if (!supportsWebGL2()) {
      setStatus("no-webgl");

      return;
    }
    setStatus("loading");
    setFlying(true);
    const hasFlown = new Promise<void>((resolve) => {
      flown.current = resolve;
    });
    Promise.all([loadIsland(locale, island.slug), loadScene(), hasFlown])
      .then(([content]) => {
        setLoaded(content);
        setStatus("idle");
        setFlying(false);
        dispatch({ type: "start", island: island.slug, stage });
      })
      .catch(() => {
        flown.current = null;
        setStatus("failed");
        setFlying(false);
      });
  };

  const start = (event: SyntheticEvent) => {
    event.preventDefault();
    if (lockedByName !== undefined) return;
    if (nextStage === undefined) setPicking(true);
    else begin(nextStage);
  };

  const playHint =
    !isHydrated || lockedByName !== undefined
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
            setStatus("idle");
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
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            id={PLAY_BUTTON_ID}
            type="submit"
            size="touch"
            className="px-6 text-base"
            disabled={!isReady || status === "loading" || lockedByName !== undefined}
            onPointerEnter={preload}
            onFocus={preload}
          >
            {t("play")}
          </Button>
          <p className="min-w-0 text-sm text-muted-foreground empty:hidden">{playHint}</p>
        </div>
        <p role="status" className="text-sm font-medium empty:hidden">
          {status === "loading" && t("loading")}
          {status === "no-webgl" && t("noWebgl")}
          {status === "failed" && t("failed")}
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
        <p className="text-sm text-muted-foreground">{t("controls")}</p>
        <p className="text-sm text-muted-foreground">{t("reward", { xp: GAME_LEVEL_XP })}</p>
      </div>

      <section
        aria-labelledby="quest-rewards-title"
        className={cn(cardVariants(), "flex flex-col gap-4")}
      >
        <h2 id="quest-rewards-title" className="text-lg">
          {tr("title")}
        </h2>
        <h3 id="quest-badges-title" className="text-base">
          {tr("badges")}
        </h3>
        {isHydrated ? (
          <ul aria-labelledby="quest-badges-title" className="grid gap-2 sm:grid-cols-2">
            {badges(won).map((badge) => (
              <li
                key={badge.id}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-sm",
                  badge.isEarned ? "border-primary" : "text-muted-foreground",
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
          <ChoicesSkeleton rows={6} className="grid gap-2 *:h-11 sm:grid-cols-2" />
        )}
        <h3 id="quest-paints-title" className="text-base">
          {tr("paints")}
        </h3>
        {isReady ? (
          <div
            role="radiogroup"
            aria-labelledby="quest-paints-title"
            className="grid gap-2 sm:grid-cols-3"
          >
            {paints.map((candidate) => {
              const isUnlocked = isPaintUnlocked(won, candidate.id);
              const unlockedBy = islands.find((outline) => outline.slug === candidate.id);

              return (
                <ChoiceRow key={candidate.id} className="has-disabled:text-muted-foreground">
                  <input
                    type="radio"
                    name="quest-paint"
                    checked={candidate.id === paint.id}
                    disabled={!isUnlocked}
                    onChange={() => {
                      setPaint(candidate.id);
                    }}
                    className={choiceInput}
                  />
                  {/* A swatch of the paint itself: the one colour on the page that is data. */}
                  <span
                    aria-hidden="true"
                    className="size-5 shrink-0 rounded-full border"
                    style={{ backgroundColor: candidate.body }}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-1.5 font-medium">
                      {tr(`paint.${candidate.id}`)}
                      {!isUnlocked && <Lock aria-hidden="true" className="size-4" />}
                    </span>
                    {!isUnlocked && (
                      <span className="text-sm">
                        {unlockedBy
                          ? tr("paintLocked", { island: unlockedBy.name })
                          : tr("goldLocked")}
                      </span>
                    )}
                  </span>
                </ChoiceRow>
              );
            })}
          </div>
        ) : (
          <ChoicesSkeleton rows={paints.length} className="grid gap-2 *:h-15 sm:grid-cols-3" />
        )}
      </section>

      {isPicking && (
        <StagePicker
          onPick={begin}
          onClose={() => {
            setPicking(false);
          }}
        />
      )}
    </form>
  );
}

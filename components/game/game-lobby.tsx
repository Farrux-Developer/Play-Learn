"use client";

import { Award, Check, Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { GameStage, loadScene } from "@/components/game/game-stage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Island } from "@/content/island-schema";
import { useHydrated } from "@/hooks/use-hydrated";
import { useMediaQuery } from "@/hooks/use-media-query";
import { GAME_LEVELS, gameLevelId, levelState } from "@/lib/game/ids";
import { loadIsland } from "@/lib/game/load-island";
import { badges, isPaintUnlocked, paintToWear, paints } from "@/lib/game/rewards";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import type { Completions } from "@/lib/progress/data";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGameSettings } from "@/store/game-settings-store";
import { useGameStore } from "@/store/game-store";
import { useProgressStore } from "@/store/progress-store";

const PLAY_BUTTON_ID = "quest-play";

const stageNumbers = Array.from({ length: GAME_LEVELS }, (_, index) => index + 1);
const stageTexts = ["stage1", "stage2", "stage3"] as const;

// What the lobby knows of an island before a game loads it: its name and its boss's.
export type IslandOutline = { slug: string; name: string; boss: string };

// Stands in for the choices of a group while saved progress is read: which island is the
// learner's, and which stages are open, is not known before that.
function ChoicesSkeleton({ rows, className }: { rows: number; className: string }) {
  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="rounded-lg" />
      ))}
    </div>
  );
}

// The island of the stage won last, or the first one.
function latestIsland(islands: readonly IslandOutline[], won: Completions): string | undefined {
  let latest: { slug: string; time: number } | undefined;
  for (const island of islands) {
    for (const stage of stageNumbers) {
      const id = gameLevelId(island.slug, stage);
      const time = Object.hasOwn(won, id) ? Date.parse(won[id]) : Number.NaN;
      if (!Number.isNaN(time) && (latest === undefined || time > latest.time)) {
        latest = { slug: island.slug, time };
      }
    }
  }

  return latest?.slug ?? islands[0]?.slug;
}

// Where a game is set up: the island, the stage, the robot's paint and the effects. It holds no
// Three.js: the scene loads when "Play" is pressed, or a little before, when it is hovered.
export function GameLobby({ islands }: { islands: readonly IslandOutline[] }) {
  const t = useTranslations("Game.lobby");
  const tr = useTranslations("Game.rewards");
  const locale = useLocale();
  const phase = useGameStore((state) => state.session.phase);
  const dispatch = useGameStore((state) => state.dispatch);
  const isHydrated = useHydrated(useProgressStore);
  const areSettingsRead = useHydrated(useGameSettings);
  const won = useProgressStore((state) => state.completedGameLevels);
  const chosenPaint = useGameSettings((state) => state.paint);
  const chosenEffects = useGameSettings((state) => state.effects);
  const setPaint = useGameSettings((state) => state.setPaint);
  const setEffects = useGameSettings((state) => state.setEffects);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [pickedIsland, setPickedIsland] = useState<string>();
  const [pickedStage, setPickedStage] = useState<number>();
  const [loaded, setLoaded] = useState<Island>();
  const [status, setStatus] = useState<"idle" | "loading" | "no-webgl" | "failed">("idle");
  const wasPlaying = useRef(false);

  const islandSlug = pickedIsland ?? latestIsland(islands, won);
  const island = islands.find((candidate) => candidate.slug === islandSlug) ?? islands.at(0);
  const states = stageNumbers.map((stage) => levelState(won, island?.slug ?? "", stage));
  // The first stage not won yet, unless the learner picked one that is open.
  const firstOpen = states.findIndex((state) => state === "open") + 1 || 1;
  const stage =
    pickedStage !== undefined && states[pickedStage - 1] !== "locked" ? pickedStage : firstOpen;
  const paint = paintToWear(won, chosenPaint);
  const hasEffects = chosenEffects ?? !prefersReducedMotion;
  const isInLobby = phase === "lobby";
  const isReady = isHydrated && areSettingsRead;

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

  const start = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!supportsWebGL2()) {
      setStatus("no-webgl");

      return;
    }
    setStatus("loading");
    loadIsland(locale, island.slug)
      .then((content) => {
        setLoaded(content);
        setStatus("idle");
        dispatch({ type: "start", island: island.slug, stage });
      })
      .catch(() => {
        setStatus("failed");
      });
  };

  return (
    <form className="flex flex-col gap-4" aria-busy={!isReady} onSubmit={start}>
      <section
        aria-labelledby="quest-island-title"
        className={cn(cardVariants(), "flex flex-col gap-4")}
      >
        <h2 id="quest-island-title" className="text-lg">
          {t("island")}
        </h2>
        {isHydrated ? (
          <div
            role="radiogroup"
            aria-labelledby="quest-island-title"
            className="grid gap-2 sm:grid-cols-2"
          >
            {islands.map((candidate) => (
              <ChoiceRow key={candidate.slug}>
                <input
                  type="radio"
                  name="quest-island"
                  checked={candidate.slug === island.slug}
                  onChange={() => {
                    setPickedIsland(candidate.slug);
                    setPickedStage(undefined);
                  }}
                  className={choiceInput}
                />
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">{candidate.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {t("boss", { boss: candidate.boss })}
                  </span>
                </span>
              </ChoiceRow>
            ))}
          </div>
        ) : (
          <ChoicesSkeleton rows={islands.length} className="grid gap-2 *:h-15 sm:grid-cols-2" />
        )}
      </section>

      <section
        aria-labelledby="quest-stage-choice-title"
        className={cn(cardVariants(), "flex flex-col gap-4")}
      >
        <h2 id="quest-stage-choice-title" className="text-lg">
          {t("stage")}
        </h2>
        {isHydrated ? (
          <div
            role="radiogroup"
            aria-labelledby="quest-stage-choice-title"
            className="grid gap-2 sm:grid-cols-3"
          >
            {stageNumbers.map((number) => {
              const state = states[number - 1];

              return (
                <ChoiceRow key={number} className="has-disabled:text-muted-foreground">
                  <input
                    type="radio"
                    name="quest-stage"
                    checked={number === stage}
                    disabled={state === "locked"}
                    onChange={() => {
                      setPickedStage(number);
                    }}
                    className={choiceInput}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-1.5 font-medium">
                      {t("stageNumber", { number })}
                      {state === "won" && (
                        <Check aria-hidden="true" className="size-4 text-success" />
                      )}
                      {state === "locked" && <Lock aria-hidden="true" className="size-4" />}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {state === "locked"
                        ? t("locked", { number: number - 1 })
                        : state === "won"
                          ? `${t(stageTexts[number - 1])}, ${t("won")}`
                          : t(stageTexts[number - 1])}
                    </span>
                  </span>
                </ChoiceRow>
              );
            })}
          </div>
        ) : (
          <ChoicesSkeleton rows={GAME_LEVELS} className="grid gap-2 *:h-15 sm:grid-cols-3" />
        )}
        <p className="text-sm text-muted-foreground">{t("reward", { xp: GAME_LEVEL_XP })}</p>
      </section>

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
        <div>
          <Button
            id={PLAY_BUTTON_ID}
            type="submit"
            size="touch"
            className="text-base"
            disabled={!isReady || status === "loading"}
            onPointerEnter={preload}
            onFocus={preload}
          >
            {t("play")}
          </Button>
        </div>
        <p role="status" className="text-sm font-medium empty:hidden">
          {status === "loading" && t("loading")}
          {status === "no-webgl" && t("noWebgl")}
          {status === "failed" && t("failed")}
        </p>
      </div>
    </form>
  );
}

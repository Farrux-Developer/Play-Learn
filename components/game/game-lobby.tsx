"use client";

import { Check, Compass, Gamepad2, Layers, Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { DirectionIcon } from "@/components/direction-icon";
import { GameStage } from "@/components/game/game-stage";
import { CourseLink } from "@/components/tracks/course-link";
import { directionStyles } from "@/components/tracks/direction-style";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { GAME_LEVELS, levelState } from "@/lib/game/ids";
import { loadTrack } from "@/lib/game/load-track";
import {
  type TrackOutline,
  currentTrack,
  passedLessons,
  questionPool,
  shuffled,
} from "@/lib/game/questions";
import { levelRules } from "@/lib/game/session";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import { isDirectionId } from "@/lib/content";
import { lessonPath } from "@/lib/tracks";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGameStore } from "@/store/game-store";
import { useProgressStore } from "@/store/progress-store";

const PLAY_BUTTON_ID = "quest-play";

// The icon before a group's heading, on a tile of a direction's gradient.
const tile =
  "flex size-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-web-from to-web-to text-white";

const levelNumbers = Array.from({ length: GAME_LEVELS }, (_, index) => index + 1);

// Stands in for the choices of a group while saved progress is read: which track is the
// learner's, and which levels are open, is not known before that.
function ChoicesSkeleton({ rows, className }: { rows: number; className: string }) {
  return (
    <div aria-hidden="true" className={className}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="rounded-lg" />
      ))}
    </div>
  );
}

// Where a game is set up: the track whose lessons it asks about, and the level. It holds no
// Three.js: the scene loads when "Play" is pressed.
export function GameLobby({ tracks }: { tracks: readonly TrackOutline[] }) {
  const t = useTranslations("Game.lobby");
  const locale = useLocale();
  const phase = useGameStore((state) => state.session.phase);
  const dispatch = useGameStore((state) => state.dispatch);
  const isHydrated = useHydrated(useProgressStore);
  const passedQuizzes = useProgressStore((state) => state.passedQuizzes);
  const wonLevels = useProgressStore((state) => state.completedGameLevels);
  const [pickedTrack, setPickedTrack] = useState<string>();
  const [pickedLevel, setPickedLevel] = useState<number>();
  const [status, setStatus] = useState<"idle" | "loading" | "no-webgl" | "failed">("idle");
  const wasPlaying = useRef(false);

  const trackSlug = pickedTrack ?? currentTrack(tracks, passedQuizzes);
  const track = tracks.find((candidate) => candidate.slug === trackSlug) ?? tracks.at(0);
  const states = levelNumbers.map((level) => levelState(wonLevels, track?.slug ?? "", level));
  // The first level not won yet, unless the learner picked one that is open.
  const firstOpen = states.findIndex((state) => state === "open") + 1 || 1;
  const level =
    pickedLevel !== undefined && states[pickedLevel - 1] !== "locked" ? pickedLevel : firstOpen;
  const passed = track ? passedLessons(track, passedQuizzes) : 0;
  const firstLesson = track?.lessons.at(0);
  const isInLobby = phase === "lobby";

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

  if (!track) return null;
  if (!isInLobby) return <GameStage />;

  const start = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!supportsWebGL2()) {
      setStatus("no-webgl");

      return;
    }
    setStatus("loading");
    loadTrack(locale, track.slug)
      .then((loaded) => {
        const { questions } = questionPool(loaded, useProgressStore.getState().passedQuizzes);
        setStatus("idle");
        dispatch({
          type: "start",
          trackSlug: track.slug,
          level,
          pool: shuffled(questions, Math.random),
        });
      })
      .catch(() => {
        setStatus("failed");
      });
  };

  return (
    <form className="flex flex-col gap-4" aria-busy={!isHydrated} onSubmit={start}>
      <section
        aria-labelledby="quest-track-title"
        className={cn(cardVariants({ surface: "glass" }), "flex flex-col gap-4")}
      >
        <h2 id="quest-track-title" className="flex items-center gap-3 text-subhead">
          <span aria-hidden="true" className={tile}>
            <Compass className="size-5" />
          </span>
          {t("track")}
        </h2>
        {isHydrated ? (
          <div
            role="radiogroup"
            aria-labelledby="quest-track-title"
            className="grid gap-2 sm:grid-cols-2"
          >
            {tracks.map((candidate) => (
              <ChoiceRow key={candidate.slug}>
                <input
                  type="radio"
                  name="quest-track"
                  checked={candidate.slug === track.slug}
                  onChange={() => {
                    setPickedTrack(candidate.slug);
                    setPickedLevel(undefined);
                  }}
                  className={choiceInput}
                />
                {isDirectionId(candidate.id) && (
                  <DirectionIcon
                    id={candidate.id}
                    className={cn("size-5 shrink-0", directionStyles[candidate.id].icon)}
                  />
                )}
                <span className="min-w-0 font-medium">{candidate.title}</span>
              </ChoiceRow>
            ))}
          </div>
        ) : (
          <ChoicesSkeleton rows={tracks.length} className="grid gap-2 *:h-11 sm:grid-cols-2" />
        )}
        {/* Tall enough for the longest of its texts, so that nothing below moves when it arrives. */}
        <p className="min-h-18 text-muted-foreground sm:min-h-12">
          {!isHydrated ? (
            t("questionsSource")
          ) : passed > 0 ? (
            t("questionsFrom", { count: passed })
          ) : (
            <>
              {t("noQuizYet")}{" "}
              {firstLesson && (
                <CourseLink
                  href={lessonPath(track, firstLesson)}
                  className="text-foreground underline underline-offset-4"
                >
                  {t("openLesson", { title: firstLesson.title })}
                </CourseLink>
              )}
            </>
          )}
        </p>
      </section>

      <section
        aria-labelledby="quest-level-title"
        className={cn(cardVariants({ surface: "glass" }), "flex flex-col gap-4")}
      >
        <h2 id="quest-level-title" className="flex items-center gap-3 text-subhead">
          <span aria-hidden="true" className={cn(tile, "from-ai-from to-ai-to")}>
            <Layers className="size-5" />
          </span>
          {t("level")}
        </h2>
        {isHydrated ? (
          <div
            role="radiogroup"
            aria-labelledby="quest-level-title"
            className="grid gap-2 sm:grid-cols-3"
          >
            {levelNumbers.map((number) => {
              const state = states[number - 1];
              const rules = levelRules[number - 1];

              return (
                <ChoiceRow key={number} className="has-disabled:text-muted-foreground">
                  <input
                    type="radio"
                    name="quest-level"
                    checked={number === level}
                    disabled={state === "locked"}
                    onChange={() => {
                      setPickedLevel(number);
                    }}
                    className={choiceInput}
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex items-center gap-1.5 font-medium">
                      {t("levelNumber", { number })}
                      {state === "won" && (
                        <Check aria-hidden="true" className="size-4 text-success" />
                      )}
                      {state === "locked" && <Lock aria-hidden="true" className="size-4" />}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {state === "locked"
                        ? t("locked", { number: number - 1 })
                        : t(state === "won" ? "rulesWon" : "rules", {
                            fragments: rules.fragments,
                            seconds: rules.seconds,
                          })}
                    </span>
                  </span>
                </ChoiceRow>
              );
            })}
          </div>
        ) : (
          <ChoicesSkeleton rows={GAME_LEVELS} className="grid gap-2 *:h-15 sm:grid-cols-3" />
        )}
        <p className="font-medium text-game-ink">{t("reward", { xp: GAME_LEVEL_XP })}</p>
      </section>

      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground">{t("controls")}</p>
        <div>
          <Button
            id={PLAY_BUTTON_ID}
            type="submit"
            size="touch"
            className="rounded-full px-6 text-base"
            disabled={!isHydrated || status === "loading"}
          >
            <Gamepad2 aria-hidden="true" />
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

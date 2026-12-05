"use client";

import { Check, Lock } from "lucide-react";
import Link from "next/link";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { GameStage } from "@/components/game/game-stage";
import { Button } from "@/components/ui/button";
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
import { plural } from "@/lib/plural";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGameStore } from "@/store/game-store";
import { useProgressStore } from "@/store/progress-store";

const levelNumbers = Array.from({ length: GAME_LEVELS }, (_, index) => index + 1);

const PLAY_BUTTON_ID = "quest-play";

const choice =
  "flex min-h-11 items-center gap-3 rounded-lg border bg-background px-3 py-2 has-checked:border-primary has-disabled:text-muted-foreground";

// Where a game is set up: the track whose lessons it asks about, and the level. It holds no
// Three.js: the scene loads when "Играть" is pressed.
export function GameLobby({ tracks }: { tracks: readonly TrackOutline[] }) {
  const phase = useGameStore((state) => state.session.phase);
  const dispatch = useGameStore((state) => state.dispatch);
  const isHydrated = useHydrated(useProgressStore);
  const passedQuizzes = useProgressStore((state) => state.passedQuizzes);
  const wonLevels = useProgressStore((state) => state.completedGameLevels);
  const [pickedTrack, setPickedTrack] = useState<string>();
  const [pickedLevel, setPickedLevel] = useState<number>();
  const [status, setStatus] = useState<"idle" | "loading" | "no-webgl" | "failed">("idle");
  const wasPlaying = useRef(false);

  // Saved progress is unknown until it is read, so the first render picks the first track.
  const trackSlug = pickedTrack ?? (isHydrated ? currentTrack(tracks, passedQuizzes) : undefined);
  const track = tracks.find((candidate) => candidate.slug === trackSlug) ?? tracks.at(0);
  const states = levelNumbers.map((level) => levelState(wonLevels, track?.slug ?? "", level));
  // The first level not won yet, unless the learner picked one that is open.
  const firstOpen = states.findIndex((state) => state === "open") + 1 || 1;
  const level =
    pickedLevel !== undefined && states[pickedLevel - 1] !== "locked" ? pickedLevel : firstOpen;
  const passed = track ? passedLessons(track, passedQuizzes) : 0;
  const firstLesson = track?.lessons.at(0);
  const isInLobby = phase === "lobby";

  // Leaving a game puts focus back where it started: on "Играть".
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
    loadTrack(track.slug)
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
    <form className="flex flex-col gap-6" onSubmit={start}>
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 font-heading text-xl font-bold">Трек</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {tracks.map((candidate) => (
            <label key={candidate.slug} className={`${choice} cursor-pointer`}>
              <input
                type="radio"
                name="quest-track"
                checked={candidate.slug === track.slug}
                onChange={() => {
                  setPickedTrack(candidate.slug);
                  setPickedLevel(undefined);
                }}
                className="size-4 shrink-0 accent-primary"
              />
              {candidate.title}
            </label>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {!isHydrated ? (
            "Вопросы берутся из уроков, которые вы прошли в этом треке."
          ) : passed > 0 ? (
            `Вопросы — из пройденных уроков этого трека: ${plural(passed, ["урок", "урока", "уроков"])}.`
          ) : (
            <>
              В этом треке вы ещё не прошли ни одного теста, поэтому игра задаст вопросы первого
              урока.{" "}
              {firstLesson && (
                <Link
                  href={`/tracks/${track.slug}/${firstLesson.slug}`}
                  className="text-foreground underline underline-offset-4"
                >
                  Открыть урок «{firstLesson.title}»
                </Link>
              )}
            </>
          )}
        </p>
      </fieldset>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 font-heading text-xl font-bold">Уровень</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {levelNumbers.map((number) => {
            const state = states[number - 1];
            const rules = levelRules[number - 1];

            return (
              <label
                key={number}
                className={`${choice} ${state === "locked" ? "" : "cursor-pointer"}`}
              >
                <input
                  type="radio"
                  name="quest-level"
                  checked={number === level}
                  disabled={state === "locked"}
                  onChange={() => {
                    setPickedLevel(number);
                  }}
                  className="size-4 shrink-0 accent-primary"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-1.5 font-medium">
                    Уровень {number}
                    {state === "won" && (
                      <Check aria-hidden="true" className="size-4 text-success" />
                    )}
                    {state === "locked" && <Lock aria-hidden="true" className="size-4" />}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {state === "locked"
                      ? `Откроется после уровня ${number - 1}`
                      : `${plural(rules.fragments, ["фрагмент", "фрагмента", "фрагментов"])}, ${rules.seconds} с на вопрос${state === "won" ? ", пройден" : ""}`}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          За первое прохождение каждого уровня — {GAME_LEVEL_XP} XP. Повторять уровни можно сколько
          угодно: это тренировка, XP за неё не добавляется.
        </p>
      </fieldset>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Управление: клавиши W, A, S, D или стрелки — идти, пробел — прыжок, Escape — пауза. На
          телефоне кнопки появятся на экране.
        </p>
        <div>
          <Button
            id={PLAY_BUTTON_ID}
            type="submit"
            className="min-h-11 px-6 text-base"
            disabled={status === "loading"}
          >
            Играть
          </Button>
        </div>
        <p role="status" className="text-sm font-medium empty:hidden">
          {status === "loading" && "Загружаю вопросы…"}
          {status === "no-webgl" &&
            "Этот браузер не поддерживает WebGL 2, поэтому игра в нём не запустится. Уроки и тесты работают как обычно."}
          {status === "failed" &&
            "Не получилось загрузить вопросы. Проверьте соединение и попробуйте ещё раз."}
        </p>
      </div>
    </form>
  );
}

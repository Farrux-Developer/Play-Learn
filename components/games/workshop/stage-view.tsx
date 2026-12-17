"use client";

import { ArrowLeft, ArrowRight, ArrowUp, Gamepad2, Grid2x2, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { SceneBox } from "@/components/games/mission/scene-box";
import { type Playable, useStage } from "@/components/games/workshop/use-stage";
import { WorkshopPicture } from "@/components/games/workshop/workshop-picture";
import type { SceneEditor, SceneLag, StageStats } from "@/components/three/workshop-scene";
import { Button } from "@/components/ui/button";
import type { Keys, Piece } from "@/content/workshop-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Run } from "@/lib/games/workshop/engine";
import type { PortalFilm } from "@/lib/games/workshop/shade";
import { type Show, lengthOfShow } from "@/lib/games/workshop/view";

const WorkshopScene = dynamic(
  () => import("@/components/three/workshop-scene").then((mod) => mod.WorkshopScene),
  { ssr: false },
);

const touchKeys = [
  ["left", ArrowLeft],
  ["jump", ArrowUp],
  ["right", ArrowRight],
] as const satisfies readonly (readonly [keyof Keys, unknown])[];

type StageViewProps = {
  show: Show;
  status: string;
  // Grows by one on every win.
  circle: number;
  // The level to play by oneself; without it there is only the show.
  playable?: Playable;
  onRun?: (run: Run, isWon: boolean) => void;
  // The boxes the engine collides with are drawn from the start.
  startsDebug?: boolean;
  selected?: number;
  pieces?: readonly Piece[];
  // One name per runner.
  names?: readonly string[];
  editor?: SceneEditor;
  film?: PortalFilm;
  light?: number;
  lag?: SceneLag;
  // How long each picture of the game stays, in seconds, while the Lag attacks.
  hold?: number;
  children?: ReactNode;
};

// The stage of a World Workshop mission: the show of what the learner set, round and round, with its
// buttons (pause, Debug), and, where the mission has a level of its own, the game view, in which the
// learner plays it with the keyboard or the buttons under it.
export function StageView({
  show,
  status,
  circle,
  playable,
  onRun,
  startsDebug = false,
  selected,
  pieces,
  names,
  editor,
  film,
  light,
  lag,
  hold = 0,
  children,
}: StageViewProps) {
  const t = useTranslations("Game.workshop");
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [isDebug, setDebug] = useState(startsDebug);
  const [stats, setStats] = useState<StageStats>();
  const surface = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const stage = useStage(show, isStill, playable, hold, onRun);
  const { isPlaying, ending } = stage;
  const isShow = lengthOfShow(show) > 0;

  const stop = () => {
    stage.stop();
    document.getElementById("stage-play")?.focus();
  };
  const onKey = (event: KeyboardEvent, isDown: boolean) => {
    if (!isPlaying || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = stage.keyOf(event.code);
    if (key) {
      event.preventDefault();
      if (!event.repeat) stage.press(key, isDown);
    } else if (isDown && event.code === "Escape") stop();
    else if (isDown && event.code === "KeyR") stage.restart();
    else if (isDown && event.code === "F1") {
      event.preventDefault();
      setDebug((value) => !value);
    }
  };
  const told =
    ending === "won"
      ? t(playable?.level.exit ? "outcomes.exited" : "outcomes.reached")
      : ending === "lost"
        ? t("outcomes.died")
        : isPlaying
          ? t("play.keys")
          : status;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={surface}
        tabIndex={isPlaying ? 0 : -1}
        role={isPlaying ? "application" : undefined}
        aria-label={isPlaying ? t("views.game") : undefined}
        data-testid="stage"
        data-view={isPlaying ? "game" : "scene"}
        data-ending={ending}
        className="rounded-tile outline-none focus-visible:ring-3 focus-visible:ring-ring"
        onKeyDown={(event) => {
          onKey(event, true);
        }}
        onKeyUp={(event) => {
          onKey(event, false);
        }}
        onBlur={stage.release}
      >
        <SceneBox
          status={told}
          picture={
            <WorkshopPicture
              show={show}
              clock={stage.clock}
              isMoving={!isStill || isPlaying}
              isDebug={isDebug}
              selected={selected}
              pieces={pieces}
              cursor={editor?.cursor}
              labels={names ? labels : undefined}
            />
          }
          scene={(props) => (
            <WorkshopScene
              {...props}
              show={show}
              clock={stage.clock}
              circle={circle}
              isDebug={isDebug}
              onStats={isDebug ? setStats : undefined}
              selected={selected}
              pieces={pieces}
              labels={names ? labels : undefined}
              editor={isPlaying ? undefined : editor}
              film={film}
              light={light}
              lag={lag}
            />
          )}
        >
          {names && (
            <div ref={labels} aria-hidden="true" className="pointer-events-none absolute inset-0">
              {names.map((name) => (
                <span
                  key={name}
                  className="absolute -translate-x-1/2 -translate-y-full rounded-xs border bg-background px-1.5 py-0.5 text-[0.6875rem] leading-4 whitespace-nowrap"
                >
                  {name}
                </span>
              ))}
            </div>
          )}
          {isPlaying && ending !== undefined && (
            <p
              aria-hidden="true"
              className="absolute top-3 left-1/2 -translate-x-1/2 rounded-sm border bg-background px-3 py-1 text-sm font-medium"
            >
              {ending === "won" ? `● ${told}` : `▲ ${told}`}
            </p>
          )}
        </SceneBox>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {playable && (
          <div role="group" aria-label={t("views.label")} className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={isPlaying ? "outline" : "secondary"}
              size="touch"
              aria-pressed={!isPlaying}
              onClick={stage.stop}
            >
              <Grid2x2 aria-hidden="true" />
              {t("views.scene")}
            </Button>
            <Button
              id="stage-play"
              type="button"
              variant={isPlaying ? "secondary" : "outline"}
              size="touch"
              aria-pressed={isPlaying}
              onClick={() => {
                stage.start();
                surface.current?.focus({ preventScroll: true });
              }}
            >
              <Gamepad2 aria-hidden="true" />
              {t("views.game")}
            </Button>
          </div>
        )}
        {!isPlaying && isShow && !isStill && (
          <Button type="button" variant="outline" size="touch" onClick={stage.togglePause}>
            {stage.isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {stage.isPaused ? t("stage.resume") : t("stage.pause")}
          </Button>
        )}
        {isPlaying && (
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              stage.restart();
              surface.current?.focus({ preventScroll: true });
            }}
          >
            {t("play.restart")}
          </Button>
        )}
        <Button
          type="button"
          variant={isDebug ? "secondary" : "outline"}
          size="touch"
          aria-pressed={isDebug}
          onClick={() => {
            setDebug((value) => !value);
          }}
        >
          {t("debug.toggle")}
        </Button>
        {isDebug && stats && (
          <p className="text-sm text-muted-foreground tabular-nums">
            {t("debug.fps", { fps: stats.fps })} · {t("debug.drawCalls", { count: stats.calls })}
          </p>
        )}
      </div>
      {isPlaying && (
        <div className="flex flex-col gap-2">
          <div
            role="group"
            aria-label={t("play.controls")}
            className="flex justify-center gap-2 select-none lg:hidden lg:pointer-coarse:flex"
          >
            {touchKeys.map(([key, Icon]) => (
              <Button
                key={key}
                type="button"
                variant="secondary"
                size="touch"
                aria-label={t(`play.${key}`)}
                className="h-14 min-w-0 flex-1 touch-none"
                onPointerDown={(event) => {
                  event.preventDefault();
                  event.currentTarget.setPointerCapture(event.pointerId);
                  stage.press(key, true);
                }}
                onPointerUp={() => {
                  stage.press(key, false);
                }}
                onLostPointerCapture={() => {
                  stage.press(key, false);
                }}
                onPointerCancel={() => {
                  stage.press(key, false);
                }}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">{t("play.keys")}</p>
        </div>
      )}
      {children}
    </div>
  );
}

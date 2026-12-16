"use client";

import { Pause, Play, PlugZap } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { cardVariants } from "@/components/card";
import { SliderRow } from "@/components/games/mission/slider-row";
import { ShapedText } from "@/components/games/status-shape";
import type { Sentences } from "@/components/games/warehouse/use-sentences";
import { type ShiftPlayerClock, speeds } from "@/components/games/warehouse/use-shift-clock";
import { Button } from "@/components/ui/button";
import type { LoadSlider } from "@/content/warehouse-schema";
import type { ShiftView } from "@/lib/games/warehouse/protocol";
import { type Timeline, methods } from "@/lib/games/warehouse/timeline";
import { TICK_MS } from "@/lib/games/warehouse/traffic";
import { endOf, lampsAt, lookOf } from "@/lib/games/warehouse/view";
import { cn } from "@/lib/utils";

// A short shift is told parcel by parcel; a long one only in numbers.
const TOLD = 16;

const lampText = {
  ok: { shape: "●", className: "text-success" },
  client: { shape: "▲", className: "text-warning" },
  server: { shape: "■", className: "text-destructive" },
} as const;

const seconds = (tick: number) => (tick * TICK_MS) / 1000;

// The parcels of a short shift in the order they came, each with its status once it is answered.
function Parcels({ timeline, tick }: { timeline: Timeline; tick: number }) {
  return (
    <ol className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
      {Array.from({ length: timeline.count }, (_, index) => {
        const status = timeline.status[index] ?? 0;
        const isBack = (timeline.finish[index] ?? 0) <= tick;
        const lamp = lampText[lookOf(status)];

        return (
          <li
            key={index}
            className={cn(
              "flex items-baseline justify-between gap-2 rounded-xs px-1.5 py-0.5 font-mono",
              (timeline.arrival[index] ?? 0) <= tick && !isBack && "bg-accent",
            )}
          >
            <span className="min-w-0 truncate">
              {methods[timeline.method[index] ?? 0]} {timeline.path[index]}
            </span>
            <span className={cn("shrink-0 tabular-nums", isBack && lamp.className)}>
              {isBack ? `${lamp.shape} ${String(status)}` : "…"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// The shift under the world: run it, play it, scrub it, speed it up, raise the load or pull a plug;
// the dock's lamps as counts, and what happened.
export function ShiftPlayer({
  shift,
  player,
  isRunning,
  onRun,
  load,
  rps,
  onRps,
  plugs,
  onPlug,
  sentences,
}: {
  shift: ShiftView | undefined;
  player: ShiftPlayerClock;
  isRunning: boolean;
  onRun: () => void;
  load: LoadSlider | undefined;
  rps: number;
  onRps: (rps: number) => void;
  // The machines whose plug may be pulled, and whether it is.
  plugs: readonly { node: string; fromTick: number; isOut: boolean }[];
  onPlug: (node: string) => void;
  sentences: Sentences;
}) {
  const t = useTranslations("Game.warehouse");
  const id = useId();
  const { tick, isPlaying, speed } = player;
  const timeline = shift?.error ? undefined : shift?.timeline;
  const lamps = timeline ? lampsAt(timeline, tick) : { ok: 0, client: 0, server: 0 };

  return (
    <section
      aria-label={t("shift.moment")}
      className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-3")}
      data-testid="shift-player"
    >
      {load && (
        <SliderRow
          label={t("shift.load")}
          value={rps}
          text={t("shift.loadValue", { rps })}
          min={load.min}
          max={load.max}
          step={load.step}
          onChange={onRps}
        />
      )}
      {load && (
        <p className="text-sm text-muted-foreground">
          {t("shift.loadChecked", { rates: load.checkAt.join(", ") })}
        </p>
      )}
      {plugs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {plugs.map(({ node, isOut }) => (
            <Button
              key={node}
              type="button"
              variant={isOut ? "secondary" : "outline"}
              size="touch"
              aria-pressed={isOut}
              onClick={() => {
                onPlug(node);
              }}
            >
              <PlugZap aria-hidden="true" />
              {t(isOut ? "shift.plugIn" : "shift.pull", { place: sentences.placeOf(node) })}
            </Button>
          ))}
        </div>
      )}
      {plugs
        .filter(({ isOut }) => isOut)
        .map(({ node, fromTick }) => (
          <p key={node} className="text-sm">
            {t("shift.pulled", {
              place: sentences.placeOf(node),
              seconds: seconds(fromTick),
            })}
          </p>
        ))}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="touch"
          disabled={isRunning}
          onClick={onRun}
          data-testid="run-shift"
        >
          {isRunning ? t("shift.running") : t("shift.run")}
        </Button>
        {timeline && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon-touch"
              aria-label={isPlaying ? t("shift.pause") : t("shift.play")}
              onClick={player.toggle}
            >
              {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </Button>
            <div role="group" aria-label={t("shift.speed")} className="flex gap-1">
              {speeds.map((value) => (
                <Button
                  key={value}
                  type="button"
                  variant={speed === value ? "secondary" : "outline"}
                  size="touch"
                  aria-pressed={speed === value}
                  onClick={() => {
                    player.setSpeed(value);
                  }}
                >
                  {t("shift.speedValue", { speed: String(value) })}
                </Button>
              ))}
            </div>
          </>
        )}
      </div>
      {timeline ? (
        <div className="flex items-center gap-3">
          <label htmlFor={id} className="sr-only">
            {t("shift.moment")}
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={endOf(timeline)}
            step={1}
            value={Math.round(tick)}
            aria-valuetext={t("shift.time", { seconds: seconds(Math.round(tick)) })}
            onChange={(event) => {
              player.seek(Number(event.target.value));
            }}
            className="h-11 min-w-0 flex-1 accent-primary"
          />
          <span className="w-16 text-right text-sm tabular-nums">
            {t("shift.time", { seconds: seconds(Math.round(tick)) })}
          </span>
        </div>
      ) : (
        !shift && <p className="text-sm text-muted-foreground">{t("shift.notRun")}</p>
      )}
      <ul aria-label={t("lampsLabel")} className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <li className="font-medium text-success tabular-nums">
          <ShapedText text={t("lampCounts.ok", { count: lamps.ok })} />
        </li>
        <li className="font-medium text-warning tabular-nums">
          <ShapedText text={t("lampCounts.clientError", { count: lamps.client })} />
        </li>
        <li className="font-medium text-destructive tabular-nums">
          <ShapedText text={t("lampCounts.serverError", { count: lamps.server })} />
        </li>
      </ul>
      {timeline && timeline.count <= TOLD && <Parcels timeline={timeline} tick={tick} />}
      {shift && !shift.error && <Log shift={shift} sentences={sentences} />}
    </section>
  );
}

// What happened, in numbers, for the whole shift.
function Log({ shift, sentences }: { shift: ShiftView; sentences: Sentences }) {
  const t = useTranslations("Game.warehouse.log");
  const { summary, rps } = shift;
  const lines = [
    rps === null ? undefined : t("rate", { rps }),
    t("summary", {
      total: summary.total,
      ok: summary.ok,
      clientErrors: summary.clientErrors,
      serverErrors: summary.serverErrors,
    }),
    ...summary.drops.map((drop) =>
      t("lost", {
        place: sentences.placeOf(drop.node),
        count: drop.count,
        cause: sentences.cause(drop.cause),
      }),
    ),
    summary.limited > 0 ? t("limited", { count: summary.limited }) : undefined,
    summary.users < summary.total
      ? t("users", { ok: summary.usersOk, total: summary.users })
      : undefined,
    t("times", { mean: summary.meanMs, p95: summary.p95Ms }),
    summary.dbQueries > 0 ? t("queries", { count: summary.dbQueries }) : undefined,
    summary.stale > 0 ? t("stale", { count: summary.stale }) : undefined,
  ].filter((line) => line !== undefined);

  return (
    <details className="rounded-tile border">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">
        {t("title")}
      </summary>
      <ul className="flex flex-col gap-1 border-t p-3 text-sm">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </details>
  );
}

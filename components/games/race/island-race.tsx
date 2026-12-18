"use client";

import {
  ArrowBigUp,
  ArrowRight,
  Flag,
  Gem,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { SceneExpand } from "@/components/games/mission/scene-expand";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { IslandSlug } from "@/lib/game/islands";
import {
  hasMagnet,
  advance,
  createRace,
  cross,
  fork,
  jump,
  laneWidth,
  length,
  rounds,
  stars,
  steer,
  tick,
  type Race,
} from "@/lib/games/race";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGuideStore } from "@/store/guide-store";
import type { buildTrack } from "./world";

const names = {
  web: ["header", "main", "footer"],
  ai: ["●", "■", "▲"],
  backend: ["GET", "POST", "DELETE"],
  "game-dev": ["JUMP", "BOOST", "BRAKE"],
};

function record(key: string) {
  try {
    const value = Number(localStorage.getItem(key));
    if (Number.isSafeInteger(value) && value > 0) return value;
  } catch {
    /* Private browser. */
  }
  return 0;
}

function StationaryTrack({ state }: { state: Race }) {
  const f = fork(state);
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <svg viewBox="0 0 720 310" className="absolute inset-0 size-full bg-muted">
        <path d="M190 55H530L720 310H0Z" fill="var(--background)" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <path
              d={`M${String(248 + i * 112)} 55L${String(120 + i * 240)} 310`}
              stroke={state.lane === i ? "var(--wood)" : "currentColor"}
              strokeDasharray="16 9"
              strokeWidth="5"
            />
          </g>
        ))}
        <g transform={`translate(${String(150 + 210 * state.lane)} 220)`}>
          <rect x="-26" y="-6" width="52" height="54" rx="15" fill="var(--wood)" />
          <rect x="-43" y="-58" width="86" height="64" rx="22" fill="var(--foreground)" />
          {[-16, 16].map((x) => (
            <circle key={x} cx={x} cy="-26" r="7" fill="var(--background)" />
          ))}
        </g>
      </svg>
      <div className="absolute inset-x-0 top-[16%] flex justify-center gap-2">
        {f.order.map((i) => (
          <span
            key={i}
            className="min-w-16 rounded-sm border bg-popover px-2 py-3 text-center font-mono font-bold"
          >
            {names[state.island][i]}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function IslandRace({ island, study }: { island: IslandSlug; study: () => void }) {
  const t = useTranslations("GameKit");
  const game = useRef(createRace(island));
  const [hud, update] = useState(() => createRace(island));
  const [best, setBest] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const still = useMediaQuery("(prefers-reduced-motion: reduce)") || failed;
  const key = "play-learn:race:" + island + (still ? ":steps" : "");
  const f = fork(hud);
  const labels = names[island];
  const target = labels[f.target];
  const active = hud.phase === "run";
  const won = hud.phase === "won";
  const clue = t(`${island}${f.target as 0 | 1 | 2}`);
  const tip = clue + " → " + target;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setBest(record(key));
    });
    return () => {
      cancelAnimationFrame(id);
    };
  }, [key]);

  useEffect(() => {
    const canvas = surface.current;
    if (!canvas || still) return;
    let scene: ReturnType<typeof buildTrack> | undefined;
    let disposed = false,
      id = 0;
    let last = 0,
      elapsed = 0,
      previous = -1;
    const fail = () => {
      if (!disposed) setFailed(true);
    };
    const pause = () => {
      const r = game.current;
      if (r.phase === "run") {
        r.phase = "pause";
        update({ ...r });
      }
    };
    const draw = (now: number) => {
      id = 0;
      if (!scene || disposed) return;
      const r = game.current;
      if (r.phase === "run") {
        elapsed += Math.max(0, Math.min(0.12, (now - last) / 1000));
        while (elapsed >= tick) {
          advance(r);
          elapsed -= tick;
        }
        if (now - previous > 85 || game.current.phase === "won") {
          update({ ...r });
          previous = now;
        }
      }
      last = now;
      scene.render(r);
      if (game.current.phase === "run") id = requestAnimationFrame(draw);
    };
    const requestDraw = () => {
      if (id !== 0) return;
      last = performance.now();
      id = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(requestDraw);
    observer.observe(canvas);
    canvas.addEventListener("race-input", requestDraw);
    canvas.addEventListener("webglcontextlost", fail);
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("blur", pause);
    void import("./world")
      .then(({ buildTrack: build }) => {
        if (disposed) return;
        if (!supportsWebGL2()) {
          fail();
          return;
        }
        scene = build(canvas, island, labels);
        scene.render(game.current);
        setReady(true);
        requestDraw();
      })
      .catch(fail);
    return () => {
      disposed = true;
      cancelAnimationFrame(id);
      observer.disconnect();
      canvas.removeEventListener("race-input", requestDraw);
      canvas.removeEventListener("webglcontextlost", fail);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
      scene?.dispose();
    };
  }, [island, labels, still]);

  useEffect(() => {
    if (!won) return;
    useGuideStore.getState().tell("won");
    const value = Math.max(record(key), hud.score);
    try {
      localStorage.setItem(key, String(value));
    } catch {
      /* Keep the in-memory record. */
    }
    const id = requestAnimationFrame(() => {
      setBest((current) => Math.max(current, value));
    });
    return () => {
      cancelAnimationFrame(id);
    };
  }, [won, hud.score, key]);

  const publish = () => {
    update({ ...game.current });
    surface.current?.dispatchEvent(new Event("race-input"));
  };
  const choose = (lane: number) => {
    const r = game.current;
    steer(r, lane);
    if (still || r.phase === "ready") r.x = (r.lane - 1) * laneWidth;
    publish();
  };
  const action = () => {
    const r = game.current;
    if (r.phase === "pause") return;
    if (still) {
      r.x = (r.lane - 1) * laneWidth;
      cross(r);
    } else jump(r);
    publish();
  };
  const toggle = () => {
    if (won) game.current = createRace(island, hud.fast);
    const r = game.current;
    r.phase = r.phase === "run" ? "pause" : "run";
    publish();
    if (r.phase === "run") {
      frame.current?.focus({ preventScroll: true });
      frame.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && document.fullscreenElement) return;
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") choose(game.current.lane - 1);
    else if (e.code === "ArrowRight" || e.code === "KeyD") choose(game.current.lane + 1);
    else if (e.code === "KeyP" || (active && e.code === "Escape")) {
      if (!e.repeat) toggle();
    } else if (
      e.code === "ArrowUp" ||
      e.code === "KeyW" ||
      (e.code === "Space" && e.target === frame.current)
    ) {
      if (!e.repeat) {
        if (active) action();
        else toggle();
      }
    } else return;
    e.preventDefault();
  };
  useEffect(() => {
    if (won) return;
    const lane = f.lane;
    const reveal = () => {
      const button = frame.current?.querySelector<HTMLButtonElement>(
        `[data-lane="${String(lane)}"]`,
      );
      button?.focus();
      button?.scrollIntoView({ block: "center" });
    };
    useGuideStore.getState().setHelp({
      prompt: tip,
      reveal,
      move: active
        ? () => {
            const r = game.current;
            steer(r, fork(r).lane);
            r.x = (r.lane - 1) * laneWidth;
            r.vx = 0;
            update({ ...r });
          }
        : undefined,
    });
    return () => {
      useGuideStore.getState().setHelp(null);
    };
  }, [tip, f.lane, won, active]);

  const actionText =
    hud.phase === "ready" ? "startRun" : active ? "stopRun" : won ? "retryRun" : "resumeRun";
  const Icon = active ? Pause : won ? RotateCcw : Play;
  const notice =
    hud.signal === "miss"
      ? t("runMiss", { label: target })
      : hud.signal === "pick"
        ? t("runPick")
        : hud.signal === "bounce"
          ? t("runBounce")
          : t("runPass");
  return (
    <section
      data-testid="race"
      data-phase={hud.phase}
      data-gate={hud.step}
      aria-label={t("raceTab")}
      className="flex flex-col gap-3"
    >
      <div
        ref={view}
        className="relative overflow-auto rounded-tile border bg-popover p-2 shadow-glass sm:p-3"
      >
        <div
          ref={frame}
          tabIndex={0}
          onKeyDown={onKey}
          className="mx-auto flex flex-col gap-2 rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 pr-12 text-sm font-semibold tabular-nums">
            <span className="flex items-center gap-1">
              <Flag aria-hidden className="size-4 text-wood" />
              {t("gateRun")} {Math.min(rounds, hud.step + 1)}/{rounds}
            </span>
            <span>
              {t("pointsRun")} {hud.score}
            </span>
            <span className="flex items-center gap-1">
              <Gem aria-hidden className="size-4 text-wood" />
              {hud.gems}
            </span>
            <span className="hidden sm:inline">
              {t("runChain")} ×{hud.combo}
            </span>
            <span className="ml-auto flex items-center gap-1">
              <Trophy aria-hidden className="size-4 text-wood" />
              {t("record")} {best}
            </span>
          </div>
          <div aria-hidden className="flex gap-1">
            {Array.from({ length: rounds }, (_, i) => (
              <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/15">
                <div
                  className="h-full bg-wood"
                  style={{
                    width:
                      i < hud.step
                        ? "100%"
                        : i === hud.step
                          ? String((100 * hud.distance) / length) + "%"
                          : "0%",
                  }}
                />
              </div>
            ))}
          </div>
          <div
            className="relative h-[clamp(13rem,43svh,35rem)] overflow-hidden rounded-sm bg-muted sm:h-[clamp(13rem,46svh,35rem)]"
            style={{ touchAction: active ? "none" : "pan-y" }}
            onPointerDown={(event) => {
              touch.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerCancel={() => {
              touch.current = null;
            }}
            onPointerUp={(event) => {
              const p = touch.current;
              touch.current = null;
              if (!p || !active) return;
              const dx = event.clientX - p.x,
                dy = event.clientY - p.y;
              if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 20)
                choose(game.current.lane + Math.sign(dx));
              else if (dy < 24) action();
            }}
          >
            {(!ready || still) && <StationaryTrack state={hud} />}
            {!still && (
              <canvas
                ref={surface}
                aria-label={t("runScene")}
                className={cn("absolute inset-0 size-full", !ready && "invisible")}
              />
            )}
            {(won || hud.phase === "pause") && (
              <div className="absolute inset-0 grid place-items-center bg-background/60">
                <div
                  className="flex max-w-full flex-col items-center gap-3 rounded-tile border bg-popover p-4 shadow-lifted"
                  role="status"
                >
                  <strong className="text-heading">{won ? t("runWin") : t("stopRun")}</strong>
                  {won && (
                    <>
                      <div className="flex gap-2">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            aria-hidden
                            className={cn("size-8 text-wood", stars(hud) >= n && "fill-current")}
                          />
                        ))}
                        <span className="sr-only">{stars(hud)} / 3</span>
                      </div>
                      <Button size="touch" onClick={study}>
                        {t("lessonsTab")}
                        <ArrowRight aria-hidden />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-1 px-1 sm:min-h-8">
            <strong role="status" className="text-base sm:text-lg">
              {won ? t("runWin") : hud.fast && hud.step >= 3 && !hud.misses ? clue : tip}
            </strong>
            <span className="text-sm font-medium text-wood">
              {!won &&
                (hud.flash > 0
                  ? notice
                  : hud.phase === "ready"
                    ? still
                      ? t("runSteady")
                      : t("runReady")
                    : hasMagnet(hud) && !still
                      ? t("magnet")
                      : "")}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-[repeat(3,1fr)_1.2fr_1.35fr]">
            {f.order.map((value, i) => (
              <Button
                type="button"
                key={i}
                data-lane={i}
                aria-pressed={hud.lane === i}
                disabled={won || hud.phase === "pause"}
                aria-label={island === "ai" ? t(`ai${value as 0 | 1 | 2}`) : undefined}
                size="touch"
                variant={hud.lane === i ? "default" : "outline"}
                className={cn("min-w-0 px-1", island === "ai" ? "text-2xl" : "font-mono")}
                onClick={() => {
                  choose(i);
                  frame.current?.focus({ preventScroll: true });
                }}
              >
                {labels[value]}
              </Button>
            ))}
            <Button
              size="touch"
              variant="secondary"
              disabled={!active}
              className="col-span-1 min-w-0 px-1 sm:px-3"
              onClick={() => {
                action();
                frame.current?.focus({ preventScroll: true });
              }}
            >
              <ArrowBigUp aria-hidden />
              {t(still ? "forward" : "jumpRun")}
            </Button>
            <Button
              data-run
              size="touch"
              className="col-span-2 sm:col-span-1"
              disabled={!still && !ready}
              onClick={toggle}
            >
              <Icon aria-hidden />
              {t(actionText)}
            </Button>
          </div>
        </div>
        <SceneExpand scene={view} />
      </div>
      <div className="flex flex-wrap items-center gap-3 px-2 text-sm">
        <strong>{t(`${island}Track`)}</strong>
        {!still && (
          <Button
            type="button"
            variant="outline"
            size="touch"
            aria-pressed={hud.fast}
            disabled={active || hud.phase === "pause"}
            onClick={() => {
              game.current.fast = !hud.fast;
              publish();
            }}
          >
            <Zap aria-hidden />
            {t("speedRun")}
          </Button>
        )}
        <p className="flex-1 basis-64 leading-6">
          {still ? t("runSteady") : t("runKeys") + " " + t("runHint")}
        </p>
      </div>
    </section>
  );
}

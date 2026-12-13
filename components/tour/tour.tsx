"use client";

import { ChevronRight, Pause, Play, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IslandPicture } from "@/components/game/island-picture";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "@/i18n/navigation";
import { showHour } from "@/lib/theme/daylight";
import { codeAt, slideShare, type TourSlideId, tourSlides } from "@/lib/tour";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGuideStore } from "@/store/guide-store";

// Each slide is a chunk of its own, fetched while the one before it is on the screen.
const loaders = {
  carousel: () => import("@/components/tour/carousel-slide"),
  web: () => import("@/components/tour/web-slide"),
  ai: () => import("@/components/tour/ai-slide"),
  backend: () => import("@/components/tour/backend-slide"),
  "game-dev": () => import("@/components/tour/game-dev-slide"),
  island: () => import("@/components/tour/island-slide"),
} as const satisfies Record<TourSlideId, unknown>;

const slides = {
  carousel: dynamic(loaders.carousel, { ssr: false }),
  web: dynamic(loaders.web, { ssr: false }),
  ai: dynamic(loaders.ai, { ssr: false }),
  backend: dynamic(loaders.backend, { ssr: false }),
  "game-dev": dynamic(loaders["game-dev"], { ssr: false }),
  island: dynamic(loaders.island, { ssr: false }),
};

// The colour opens over a slide, waits for the next one's first picture (no longer than PATIENCE),
// and fades.
const COVER_MS = 520;
const PATIENCE_MS = 7000;
// How often the bar and the line of code follow the time.
const TICK_MS = 80;

// The page under the show rests: its scenes stop drawing while its <main> is not laid out.
function useRestingPage() {
  useEffect(() => {
    const main = document.querySelector("main");
    const { scrollY } = window;
    if (main) main.style.display = "none";

    return () => {
      main?.style.removeProperty("display");
      window.scrollTo({ top: scrollY, behavior: "instant" });
      showHour(null);
    };
  }, []);
}

type Phase = "covered" | "shown" | "done";

// The site in a minute: the carousel, each game at work, and the island they build, one after
// another by themselves, each under its title and a line of its code. Space pauses it, the arrow
// goes on to the next, Escape ends it.
export default function Tour({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Tour");
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const canRender = useMemo(() => supportsWebGL2(), []);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("covered");
  const [isReady, setReady] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const [isPaused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const slide = tourSlides[index];
  useRestingPage();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    useGuideStore.getState().tell("tour");

    return () => {
      dialog.close();
    };
  }, []);

  const open = useCallback((next: number) => {
    setIndex(next);
    setElapsed(0);
    setReady(false);
    setFailed(false);
    setPaused(false);
    setPhase("covered");
  }, []);
  const go = useCallback(() => {
    if (index + 1 < tourSlides.length) open(index + 1);
    else setPhase("done");
  }, [index, open]);

  // The colour lifts once the slide has drawn itself, and no sooner than it has opened.
  useEffect(() => {
    if (phase !== "covered") return;
    const isWaiting = canRender && !isReady && !hasFailed;
    const timer = setTimeout(
      () => {
        setPhase("shown");
      },
      isWaiting ? PATIENCE_MS : COVER_MS + 350,
    );

    return () => {
      clearTimeout(timer);
    };
  }, [phase, isReady, hasFailed, canRender, index]);

  // The time of a slide, and the next slide's code while it passes.
  useEffect(() => {
    if (phase !== "shown") return;
    const next = tourSlides.at(index + 1);
    if (next && canRender) void loaders[next.id]().catch(() => undefined);
    if (isPaused) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const step = Math.min(400, now - last) / 1000;
      last = now;
      setElapsed((value) => value + step);
    }, TICK_MS);

    return () => {
      clearInterval(timer);
    };
  }, [phase, isPaused, index, canRender]);

  useEffect(() => {
    if (phase !== "shown" || elapsed < slide.seconds) return;
    const timer = setTimeout(go, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [phase, elapsed, slide, go]);

  const onReady = useCallback(() => {
    setReady(true);
  }, []);
  const onFail = useCallback(() => {
    setFailed(true);
  }, []);

  const Slide = slides[slide.id];
  const code = codeAt(slide, elapsed);
  const isDone = phase === "done";
  const isCovered = phase === "covered";

  return createPortal(
    <dialog
      ref={ref}
      aria-label={t("openLabel")}
      data-testid="tour"
      data-slide={isDone ? "done" : slide.id}
      data-phase={phase}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" && !isDone) go();
        if (event.code === "Space" && event.target === ref.current) {
          event.preventDefault();
          setPaused((value) => !value);
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-linear-to-b from-sky-top to-sky-horizon p-0 text-foreground"
    >
      {!isDone && (
        <div key={`${String(round)}-${slide.id}`} aria-hidden="true" className="absolute inset-0">
          {canRender && !hasFailed ? (
            <SceneErrorBoundary onError={onFail}>
              <Slide
                isShown={phase === "shown"}
                isStill={isStill}
                onReady={onReady}
                onFail={onFail}
              />
            </SceneErrorBoundary>
          ) : (
            <div className="absolute inset-x-0 top-16 bottom-56 grid place-items-center">
              <IslandPicture island={slide.colour} />
            </div>
          )}
        </div>
      )}

      {!isDone && (
        <div
          aria-live="polite"
          className={cn(
            "absolute inset-x-3 bottom-3 flex flex-col items-start gap-3 sm:inset-x-8 sm:bottom-8",
            isCovered && "invisible",
          )}
        >
          {code !== undefined && (
            <p
              key={code}
              className="tile-lay max-w-full truncate rounded-tile border bg-popover px-4 py-2 font-mono text-sm shadow-lifted sm:text-base"
            >
              {code}
            </p>
          )}
          <div
            key={slide.id}
            className="tile-lay w-full max-w-xl rounded-tile border bg-popover p-4 shadow-lifted sm:p-6"
          >
            <p className="text-label text-muted-foreground uppercase">
              {t(`slides.${slide.id}.kicker`)}
            </p>
            <h2 className="mt-1 text-title">{t(`slides.${slide.id}.title`)}</h2>
            <p className="mt-2 leading-7 text-muted-foreground">{t(`slides.${slide.id}.text`)}</p>
          </div>
        </div>
      )}

      {/* The colour between two slides, with the name of what comes. */}
      <div
        key={`cover-${String(round)}-${String(index)}`}
        aria-hidden="true"
        style={{ backgroundColor: `var(--island-${slide.colour})` }}
        className={cn(
          "absolute inset-0 grid place-items-center",
          isCovered
            ? "tour-cover"
            : "pointer-events-none opacity-0 motion-safe:transition-opacity motion-safe:duration-300",
        )}
      >
        <p className="mx-4 rounded-tile bg-background px-6 py-3 text-center font-heading text-title shadow-lifted">
          {t(`slides.${slide.id}.title`)}
        </p>
      </div>

      {isDone && (
        <div className="absolute inset-0 grid place-items-center p-4">
          <div className="tile-lay flex max-w-xl flex-col items-center gap-5 rounded-tile border bg-popover p-6 text-center shadow-lifted sm:p-10">
            <h2 className="text-title">{t("end.title")}</h2>
            <p className="leading-7 text-muted-foreground">{t("end.text")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                size="touch"
                autoFocus
                onClick={() => {
                  router.push("/play");
                  onClose();
                }}
              >
                {t("end.play")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="touch"
                onClick={() => {
                  setRound((value) => value + 1);
                  open(0);
                }}
              >
                <RotateCcw aria-hidden="true" />
                {t("end.again")}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="absolute inset-x-3 top-3 flex items-center gap-2 sm:inset-x-8 sm:top-6">
        <ol aria-hidden="true" className="flex h-11 flex-1 items-center gap-1.5">
          {tourSlides.map(({ id, seconds }, at) => (
            <li
              key={id}
              style={{ flexGrow: seconds }}
              className="h-1.5 overflow-hidden rounded-xs bg-foreground/20"
            >
              <span
                className="block h-full origin-left bg-foreground"
                style={{
                  transform: `scaleX(${String(isDone ? 1 : slideShare(at, index, elapsed))})`,
                }}
              />
            </li>
          ))}
        </ol>
        {!isDone && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon-touch"
              aria-label={isPaused ? t("resume") : t("pause")}
              onClick={() => {
                setPaused((value) => !value);
              }}
            >
              {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-touch"
              aria-label={t("next")}
              onClick={go}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          aria-label={t("close")}
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </dialog>,
    document.body,
  );
}

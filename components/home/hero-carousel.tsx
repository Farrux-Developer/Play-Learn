"use client";

import { useSelection } from "@/components/home/hero-selection";
import { ArrowRight, BookOpen, Hand, Play, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { buttonVariants } from "@/components/ui/button";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Link } from "@/i18n/navigation";
import { type Carousel, type CarouselInput, dragCarousel, restCarousel } from "@/lib/hero/wheel";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

const HomeWorldsScene = dynamic(
  () => import("@/components/three/home-worlds-scene").then((module) => module.HomeWorldsScene),
  { ssr: false },
);

// What the panel says about one world; the page writes it, in its language.
export type CarouselWorld = {
  id: LandmarkId;
  // The world's colours: `web`, `ai`, `backend` or `game`.
  realm: string;
  place: string;
  game: string;
  description: string;
  gameHref: string;
  trackHref: string;
};

export type CarouselWords = {
  scene: string;
  hint: string;
  play: string;
  lessons: string;
  back: string;
  howTitle: string;
  steps: readonly [string, string, string];
  chosen: string;
};

const dirOf: Record<LandmarkId, string> = {
  web: "dir-web",
  ai: "dir-ai",
  backend: "dir-backend",
  "game-dev": "dir-game-dev",
};

// How far a pointer must move, in pixels, before a press becomes a drag of the wheel.
const DRAG_START = 6;

// The home page's wheel of the four worlds. The 3D scene (components/three/home-worlds-scene.tsx)
// starts by the scene start rule; until then, and for good without WebGL 2 or under reduced
// motion, four soft discs in the worlds' colours hold the stage. The names under it choose a world
// as pressing an island does, by keyboard too: the wheel brings that island forward and the panel
// opens with "Play", the world's game, and how a game is played, in three steps. The hero takes the
// chosen world's colours and its picture (`data-chosen` on the section, app/globals.css).
export function HeroCarousel({ worlds, words }: { worlds: CarouselWorld[]; words: CarouselWords }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { hasStarted, isActive } = useDeferredScene(stageRef);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(
    () => hasStarted && !prefersStillness && supportsWebGL2(),
    [hasStarted, prefersStillness],
  );
  const showScene = canRender && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";

  const { chosen, pick: setChosen } = useSelection();
  const [hovered, setHovered] = useState<LandmarkId | null>(null);
  const carouselRef = useRef<Carousel>(restCarousel());
  const inputRef = useRef<CarouselInput>({ chosen: null, isHeld: false, isSlowed: false });
  const wasDraggedRef = useRef(false);
  const dragRef = useRef<{ x: number; startX: number; time: number } | null>(null);
  const world = worlds.find((entry) => entry.id === chosen);

  useEffect(() => {
    inputRef.current.chosen = chosen;
  }, [chosen]);

  useEffect(() => {
    inputRef.current.isSlowed = hovered !== null;
  }, [hovered]);

  useEffect(() => {
    if (chosen === null) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChosen(null);
    };
    window.addEventListener("keydown", close);

    return () => {
      window.removeEventListener("keydown", close);
    };
  }, [chosen, setChosen]);

  const handleReady = useCallback(() => {
    setOutcome("ready");
  }, []);
  const handleFail = useCallback(() => {
    setOutcome("failed");
  }, []);
  const pick = setChosen;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative w-full max-w-2xl">
        <div
          ref={stageRef}
          role="img"
          aria-label={words.scene}
          data-scene={isSceneVisible ? "ready" : "static"}
          className={cn(
            "hero-stage relative aspect-square w-full touch-pan-y select-none",
            hovered && "cursor-pointer",
          )}
          onPointerDown={(event) => {
            wasDraggedRef.current = false;
            dragRef.current = { x: event.clientX, startX: event.clientX, time: performance.now() };
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            const stage = stageRef.current;
            if (!drag || !stage) return;
            if (!wasDraggedRef.current && Math.abs(event.clientX - drag.startX) < DRAG_START)
              return;
            wasDraggedRef.current = true;
            if (chosen !== null) return;
            inputRef.current.isHeld = true;
            const now = performance.now();
            dragCarousel(
              carouselRef.current,
              event.clientX - drag.x,
              stage.clientWidth,
              (now - drag.time) / 1000,
            );
            drag.x = event.clientX;
            drag.time = now;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
            inputRef.current.isHeld = false;
          }}
          onPointerUp={(event) => {
            const drag = dragRef.current;
            const dx = drag ? event.clientX - drag.startX : 0;
            if (chosen && Math.abs(dx) > 40) {
              const i = worlds.findIndex((entry) => entry.id === chosen);
              pick(worlds[(i + worlds.length - Math.sign(dx)) % worlds.length].id);
            } else if (
              !isSceneVisible &&
              !wasDraggedRef.current &&
              event.target instanceof HTMLElement
            ) {
              const orb = event.target.dataset.orb;
              const selected = worlds.find((entry) => entry.id === orb);
              if (selected) pick(selected.id);
            }
            dragRef.current = null;
            inputRef.current.isHeld = false;
          }}
          onPointerLeave={() => {
            dragRef.current = null;
            inputRef.current.isHeld = false;
          }}
        >
          {/* Four soft discs where the islands stand on the wheel, until the scene is in. */}
          <div
            aria-hidden="true"
            className={cn(
              "hero-orbit absolute inset-0",
              isSceneVisible && "opacity-0 motion-safe:transition-opacity motion-safe:duration-700",
            )}
          >
            <span data-orb="web" className="hero-orb top-[58%] left-1/2 cursor-pointer dir-web" />
            <span data-orb="ai" className="hero-orb top-[42%] left-[82%] cursor-pointer dir-ai" />
            <span
              data-orb="backend"
              className="hero-orb top-[30%] left-1/2 cursor-pointer dir-backend"
            />
            <span
              data-orb="game-dev"
              className="hero-orb top-[42%] left-[18%] cursor-pointer dir-game-dev"
            />
          </div>
          {showScene && (
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-700",
                isSceneVisible ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <SceneErrorBoundary onError={handleFail}>
                <HomeWorldsScene
                  isActive={isActive}
                  isVisible={isSceneVisible}
                  onReady={handleReady}
                  onFail={handleFail}
                  carouselRef={carouselRef}
                  inputRef={inputRef}
                  onPick={pick}
                  onHover={setHovered}
                  wasDraggedRef={wasDraggedRef}
                />
              </SceneErrorBoundary>
            </div>
          )}
        </div>
        {world && (
          <div
            key={world.id}
            data-realm={world.realm}
            className={cn(
              dirOf[world.id],
              cardVariants({ surface: "hud", padding: "none" }),
              "hero-panel relative -mt-6 flex flex-col gap-3 p-5 pt-6 text-foreground shadow-lifted sm:absolute sm:inset-x-6 sm:bottom-0 sm:mt-0 sm:p-5 sm:pt-6",
            )}
          >
            <button
              type="button"
              aria-label={words.back}
              onClick={() => {
                setChosen(null);
              }}
              className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
            <div className="flex flex-col gap-1 pr-10">
              <p className="text-label text-dir-ink uppercase">{world.place}</p>
              <h2 className="text-heading">{world.game}</h2>
              <p className="line-clamp-2 text-sm leading-6 text-foreground/85">
                {world.description}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-label text-muted-foreground uppercase">{words.howTitle}</p>
              <ol className="grid gap-2 sm:grid-cols-3">
                {words.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2 text-sm leading-5">
                    <span
                      aria-hidden="true"
                      className="grid size-6 shrink-0 place-items-center rounded-full bg-dir font-semibold text-background tabular-nums"
                    >
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={world.gameHref}
                prefetch={false}
                className={cn(buttonVariants({ size: "touch" }), "h-12 gap-2 px-6")}
              >
                <Play aria-hidden="true" className="size-4" />
                {words.play}
              </Link>
              <Link
                href={world.trackHref}
                prefetch={false}
                className={cn(buttonVariants({ variant: "outline", size: "touch" }), "h-12 gap-2")}
              >
                <BookOpen aria-hidden="true" className="size-4" />
                {words.lessons}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      <p className="flex items-center gap-2 text-sm text-foreground/80">
        <Hand aria-hidden="true" className="hero-hint-hand size-4" />
        {words.hint}
      </p>
      <ul className="flex flex-wrap justify-center gap-2">
        {worlds.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              aria-pressed={chosen === entry.id}
              onClick={() => {
                setChosen(chosen === entry.id ? null : entry.id);
              }}
              onPointerEnter={() => {
                setHovered(entry.id);
              }}
              onPointerLeave={() => {
                setHovered(null);
              }}
              className={cn(
                dirOf[entry.id],
                "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-popover/85 py-1.5 pr-4 pl-2 text-sm text-foreground shadow-glass hover:border-dir aria-pressed:border-dir motion-safe:transition-colors",
              )}
            >
              <span aria-hidden="true" className="size-5 rounded-full bg-dir ring-2 ring-dir/40" />
              {entry.place}
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {world ? `${words.chosen} ${world.place}` : ""}
      </p>
    </div>
  );
}

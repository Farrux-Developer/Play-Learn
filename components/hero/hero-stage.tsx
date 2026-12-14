"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { arrangementList } from "@/components/hero/hero-frame";
import { type HeroDirection, HeroNames, type HeroNamesFrame } from "@/components/hero/hero-names";
import { HeroStill } from "@/components/hero/hero-still";
import { HeroPanel, type HeroWords } from "@/components/hero/hero-panel";
import { LazyIslandsScene } from "@/components/three/lazy-islands-scene";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { isPlainPress, useFlyIn } from "@/hooks/use-fly-in";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  type Carousel,
  type CarouselInput,
  dragCarousel,
  islandAt,
  namePlaceAt,
  restCarousel,
} from "@/lib/hero/carousel";
import { type Arrangement, TALL_QUERY } from "@/lib/hero/layout";
import { frameCamera } from "@/lib/hero/view";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

type HeroStageProps = {
  // The page's <h1> and the line under it.
  title: ReactNode;
  // Each arrangement's frame and the names placed in it.
  frames: Record<Arrangement, HeroNamesFrame>;
  directions: readonly HeroDirection[];
  words: HeroWords;
  // What the stage shows, for people who cannot see it: the four names.
  description: string;
};

// A pointer that moves further than this turns the ring; less, and it was a press.
const DRAG_PX = 6;

type Drag = { x: number; at: number; total: number; pointer: number };

// Moves each name to where its island is now: a transform from its place at rest, so nothing is
// laid out again, and the nearer name over the farther one.
function moveNames(
  list: HTMLUListElement,
  arrangement: Arrangement,
  frame: HeroNamesFrame,
  carousel: Carousel,
) {
  const { clientWidth: width, clientHeight: height } = list;
  const camera = frameCamera(arrangement);
  for (const [index, item] of [...list.children].entries()) {
    if (!(item instanceof HTMLElement)) continue;
    const rest = frame.places[index];
    const { x, top, depth } = namePlaceAt(arrangement, carousel, index, camera);
    // A wide name by the edge of a narrow stage stays whole.
    const half = Math.min(item.offsetWidth / 2 + 4, width / 2);
    const at = Math.min(width - half, Math.max(half, x * width));
    const [dx, dy] = [at - rest.x * width, (top - rest.top) * height];
    item.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    item.style.zIndex = String(Math.round(100 - depth));
  }
}

// The hero (docs/superpowers/specs/2026-12-13-finale-design.md, section 1): the four directions as
// a carousel of islands that turns by itself. The still shows at once; the 3D scene takes over from
// it when the visitor shows interest, in the same pose, if the browser can render it and the visitor
// has not asked for less motion. Pressing an island, or its name, brings it to the front and stops
// the ring, and the button under it goes into its game. Everything but the turning works on the
// still as well.
export function HeroStage({ title, frames, directions, words, description }: HeroStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const learnRef = useRef<HTMLAnchorElement>(null);
  const listRefs = useRef<Partial<Record<Arrangement, HTMLUListElement | null>>>({});
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  // The same question the CSS asks to show the tall still and its names.
  const arrangement: Arrangement = useMediaQuery(TALL_QUERY) ? "tall" : "wide";
  const { hasStarted, isActive } = useDeferredScene(rootRef);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  // Asked only once the scene is about to start: the question itself costs a WebGL context.
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !prefersStillness && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";

  const [chosenId, setChosenId] = useState<LandmarkId | null>(null);
  const [isPaused, setPaused] = useState(false);
  const [isEntering, setEntering] = useState(false);
  const carouselRef = useRef<Carousel>(restCarousel());
  const inputRef = useRef<CarouselInput>({
    chosen: null,
    shown: null,
    isHeld: false,
    isSlowed: false,
  });
  const hoveredRef = useRef<LandmarkId | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const pausedRef = useRef(false);
  const flyIn = useFlyIn();
  const chosen = directions.find(({ id }) => id === chosenId);

  const hold = useCallback(() => {
    inputRef.current.isHeld = pausedRef.current || dragRef.current !== null;
    // Over an island it only slows down: the islands fill the stage, and a ring that stood still
    // under the mouse would seldom turn at all.
    inputRef.current.isSlowed = hoveredRef.current !== null;
  }, []);

  // The island a mouse rests on, for the scene (which reads it every frame) and, as `data-hovered`
  // on the hero, for the cursor and the browser tests. Nothing renders again.
  const setHovered = useCallback(
    (id: LandmarkId | null) => {
      if (hoveredRef.current === id) return;
      hoveredRef.current = id;
      hold();
      const root = rootRef.current;
      if (id === null) root?.removeAttribute("data-hovered");
      else root?.setAttribute("data-hovered", id);
    },
    [hold],
  );

  const choose = useCallback((id: LandmarkId | null) => {
    inputRef.current.chosen = id;
    inputRef.current.shown = null;
    setChosenId(id);
  }, []);

  // The button of the chosen island takes the focus, so that the next press goes in.
  useEffect(() => {
    if (chosenId !== null) learnRef.current?.focus({ preventScroll: true });
  }, [chosenId]);

  // Next.js keeps a page that was left, hidden, and runs this when it hides it: a visitor who comes
  // back finds the carousel turning again.
  useEffect(() => {
    const input = inputRef.current;

    return () => {
      input.chosen = null;
      input.shown = null;
      setChosenId(null);
      setEntering(false);
    };
  }, []);

  const onStep = useCallback(() => {
    const list = listRefs.current[arrangement];
    if (list) moveNames(list, arrangement, frames[arrangement], carouselRef.current);
  }, [arrangement, frames]);

  // Back to the still: the names stand where it draws them.
  useEffect(() => {
    if (isSceneVisible) return;
    carouselRef.current = restCarousel();
    onStep();
  }, [isSceneVisible, onStep]);

  const handleReady = useCallback(() => {
    setOutcome("ready");
  }, []);
  const handleFail = useCallback(() => {
    setOutcome("failed");
  }, []);

  // The island under the pointer, by where the carousel has put them: the still and the scene
  // agree, so this asks neither the SVG nor the canvas.
  const islandUnder = (event: PointerEvent) => {
    const list = listRefs.current[arrangement];
    const box = list?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return null;
    const point = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    };

    return islandAt(arrangement, carouselRef.current, point, box.width / box.height);
  };

  const enter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!chosen || !isPlainPress(event)) return;
    event.preventDefault();
    if (isEntering) return;
    setEntering(isSceneVisible);
    const stage = stageRef.current?.getBoundingClientRect();
    flyIn({
      href: chosen.href,
      island: chosen.id,
      title: chosen.game,
      from: stage && { x: stage.left + stage.width / 2, y: stage.top + stage.height * 0.55 },
    });
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // A name is a link of its own.
    if (event.target instanceof Element && event.target.closest("a") !== null) return;
    dragRef.current = {
      x: event.clientX,
      at: event.timeStamp,
      total: 0,
      pointer: event.pointerId,
    };
    hold();
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag?.pointer !== event.pointerId) {
      // Over a name it is the name that counts, whatever island passes behind it.
      const isOverName = event.target instanceof Element && event.target.closest("a") !== null;
      if (event.pointerType === "mouse" && !isOverName) setHovered(islandUnder(event));

      return;
    }
    const dx = event.clientX - drag.x;
    const isTurning = drag.total > DRAG_PX;
    drag.total += Math.abs(dx);
    if (isSceneVisible && chosenId === null && drag.total > DRAG_PX) {
      if (!isTurning) event.currentTarget.setPointerCapture(event.pointerId);
      const width = event.currentTarget.clientWidth;
      dragCarousel(carouselRef.current, dx, width, (event.timeStamp - drag.at) / 1000);
    }
    drag.x = event.clientX;
    drag.at = event.timeStamp;
  };
  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag?.pointer !== event.pointerId) return;
    dragRef.current = null;
    hold();
    if (event.type !== "pointerup" || drag.total > DRAG_PX) return;
    const id = islandUnder(event);
    if (id !== chosenId) choose(id);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && chosenId !== null) choose(null);
  };

  return (
    <div
      ref={rootRef}
      data-testid="hero"
      data-scene={isSceneVisible ? "ready" : "static"}
      data-chosen={chosenId ?? undefined}
      onKeyDown={onKeyDown}
      // As tall as the first screen under the header (the bar and its hairline), up to 64rem on a
      // very tall one.
      className="flex min-h-[min(calc(100svh-4.25rem),64rem)] flex-col items-center gap-1 pt-3 pb-4 sm:gap-2 sm:pt-5 sm:pb-6"
    >
      {title}
      {/* Each arrangement's frame stands whole and centred in the stage (hero-frame.ts), sized in the
          units of the two layers below, and the scene's camera frames the same box. The layers are
          absolutely placed, so their height is definite: asked of the stage itself, a stretched
          flex item, `cqh` came out as 0. */}
      <div
        ref={stageRef}
        data-testid="hero-stage"
        className="relative min-h-60 w-full flex-1 cursor-grab touch-pan-y overflow-clip select-none in-data-hovered:cursor-pointer"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={() => {
          setHovered(null);
        }}
      >
        <div
          role="img"
          aria-label={description}
          className="[container-type:size] pointer-events-none absolute inset-0"
        >
          <div
            data-testid="hero-illustration"
            className={cn(
              "absolute inset-0",
              // It fades out under the scene; it comes back at once if the scene is lost.
              isSceneVisible && "opacity-0 motion-safe:transition-opacity motion-safe:duration-600",
            )}
          >
            <HeroStill />
          </div>
          {showScene && (
            <SceneErrorBoundary onError={handleFail}>
              <LazyIslandsScene
                stageRef={stageRef}
                isActive={isActive}
                isVisible={isSceneVisible}
                isEntering={isEntering}
                onReady={handleReady}
                onFail={handleFail}
                onStep={onStep}
                hoveredRef={hoveredRef}
                carouselRef={carouselRef}
                inputRef={inputRef}
              />
            </SceneErrorBoundary>
          )}
        </div>
        <div className="[container-type:size] pointer-events-none absolute inset-0">
          {arrangementList.map((each) => (
            <HeroNames
              key={each}
              ref={(list) => {
                listRefs.current[each] = list;
              }}
              arrangement={each}
              frame={frames[each]}
              directions={directions}
              chosen={chosenId}
              onChoose={(id, event) => {
                if (id === chosenId) enter(event);
                else if (isPlainPress(event)) {
                  event.preventDefault();
                  choose(id);
                }
              }}
              onHover={setHovered}
              onFocus={(id) => {
                inputRef.current.shown = id;
              }}
            />
          ))}
        </div>
      </div>
      <HeroPanel
        words={words}
        directions={directions}
        chosen={chosen}
        canPause={isSceneVisible}
        isPaused={isPaused}
        onPause={() => {
          pausedRef.current = !isPaused;
          setPaused(!isPaused);
          hold();
        }}
        onLearn={enter}
        onBack={() => {
          choose(null);
        }}
        learnRef={learnRef}
      />
    </div>
  );
}

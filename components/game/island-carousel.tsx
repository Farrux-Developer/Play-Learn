"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IslandPicture } from "@/components/game/island-picture";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { IslandSlug } from "@/lib/game/islands";
import {
  type Motion,
  type SlideLook,
  indexAt,
  isSettled,
  offsetOf,
  slideLook,
  snapTarget,
  stepSpring,
} from "@/lib/game/carousel";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

// Three.js arrives with this chunk only, once the scene may start (hooks/use-deferred-scene.ts).
// Nothing stands in while it loads: the pictures are still showing.
const IslandCarouselScene = dynamic(
  () => import("@/components/three/island-carousel-scene").then((mod) => mod.IslandCarouselScene),
  { ssr: false },
);

// A pointer that moves less than this before it is let go has clicked, not dragged.
const CLICK_SLOP = 6;
// Let go after resting longer than this, a drag throws nothing.
const THROW_WINDOW = 100;
// How far apart two islands stand, in widths of the carousel.
const SPACING = slideLook(1).x;

type Drag = {
  startX: number;
  startPosition: number;
  lastX: number;
  lastTime: number;
  // Islands per second, smoothed.
  velocity: number;
  width: number;
};

// Where a picture stands for its look. Written straight to the element on every frame of the
// motion, so that React renders only when the island in the centre changes.
function lookStyle(look: SlideLook) {
  return {
    transform: `translateX(calc(-50% + ${String(look.x * 100)}cqw)) scale(${String(look.scale)}) rotateY(${String(look.turn)}rad)`,
    filter: look.brightness < 1 ? `brightness(${String(look.brightness)})` : "none",
    visibility: look.isVisible ? "visible" : "hidden",
    zIndex: String(Math.round(10 - Math.abs(look.x) * 10)),
  } as const;
}

function applyLook(element: HTMLElement, look: SlideLook) {
  Object.assign(element.style, lookStyle(look));
}

type IslandCarouselProps = {
  islands: readonly { slug: IslandSlug; name: string }[];
  // The island in the centre, and the learner's choice of another.
  index: number;
  onIndexChange: (index: number) => void;
  // The id of the heading that names the carousel.
  labelledBy: string;
  hasEffects: boolean;
  // "Play" was pressed: the camera flies into the island, then `onFlown` is called. Without the
  // scene there is no flight, and it is called at once.
  isFlying: boolean;
  onFlown: () => void;
};

// "Choose your island": one island in the centre, its neighbours smaller, dimmed and turned at
// the sides. Swipe or drag, the arrow keys or the buttons move it; a spring carries it to the
// nearest island. Still pictures show first; the 3D scene takes over when it may start.
export function IslandCarousel({
  islands,
  index,
  onIndexChange,
  labelledBy,
  hasEffects,
  isFlying,
  onFlown,
}: IslandCarouselProps) {
  const t = useTranslations("Game.carousel");
  const count = islands.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const motion = useRef<Motion>({ position: index, velocity: 0, target: index });
  const drag = useRef<Drag | null>(null);
  const frame = useRef(0);
  // Whether the learner has moved the carousel: until then a change of the centre island (saved
  // progress being read) jumps instead of sliding, and nothing is announced.
  const [hasMoved, setMoved] = useState(false);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { hasStarted, isActive } = useDeferredScene(rootRef);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !prefersReducedMotion && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";

  const paint = useCallback(() => {
    slides.current.forEach((element, slide) => {
      if (element) applyLook(element, slideLook(offsetOf(slide, motion.current.position, count)));
    });
  }, [count]);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const tick = (now: number) => {
      motion.current = stepSpring(motion.current, (now - last) / 1000);
      last = now;
      paint();
      if (!isSettled(motion.current)) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint]);

  // Sends the carousel to an island: by the spring, or at once under reduced motion.
  const settle = useCallback(
    (target: number, velocity: number) => {
      setMoved(true);
      motion.current = prefersReducedMotion
        ? { position: target, velocity: 0, target }
        : { position: motion.current.position, velocity, target };
      run();
      onIndexChange(indexAt(target, count));
    },
    [count, onIndexChange, prefersReducedMotion, run],
  );

  const go = (step: number) => {
    if (isFlying) return;
    settle(Math.round(motion.current.target) + step, motion.current.velocity);
  };

  // React writes the centre island's styles when it renders; the motion's own win.
  useLayoutEffect(() => {
    paint();
  });

  // The centre island changed from outside (saved progress was read): follow it.
  useEffect(() => {
    const current = motion.current;
    if (drag.current || indexAt(current.target, count) === index) return;
    const target = current.target + offsetOf(index, current.target, count);
    motion.current =
      hasMoved && !prefersReducedMotion
        ? { ...current, target }
        : { position: target, velocity: 0, target };
    run();
  }, [count, hasMoved, index, prefersReducedMotion, run]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  // Without the scene there is nothing to fly through.
  useEffect(() => {
    if (isFlying && !isSceneVisible) onFlown();
  }, [isFlying, isSceneVisible, onFlown]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isFlying) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    cancelAnimationFrame(frame.current);
    drag.current = {
      startX: event.clientX,
      startPosition: motion.current.position,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
      width: event.currentTarget.clientWidth * SPACING,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const seconds = (event.timeStamp - current.lastTime) / 1000;
    if (seconds > 0) {
      const velocity = -(event.clientX - current.lastX) / current.width / seconds;
      current.velocity = velocity * 0.7 + current.velocity * 0.3;
    }
    current.lastX = event.clientX;
    current.lastTime = event.timeStamp;
    const position = current.startPosition - (event.clientX - current.startX) / current.width;
    motion.current = { position, velocity: current.velocity, target: motion.current.target };
    paint();
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current) return;
    if (Math.abs(event.clientX - current.startX) < CLICK_SLOP) {
      // A click on a neighbour brings it to the centre.
      const box = event.currentTarget.getBoundingClientRect();
      const across = (event.clientX - box.left) / box.width;
      if (across < 0.3) go(-1);
      else if (across > 0.7) go(1);
      else settle(Math.round(motion.current.position), 0);

      return;
    }
    const velocity = event.timeStamp - current.lastTime > THROW_WINDOW ? 0 : current.velocity;
    settle(snapTarget(motion.current.position, velocity), velocity);
  };

  const onPointerCancel = () => {
    if (!drag.current) return;
    drag.current = null;
    settle(Math.round(motion.current.position), 0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowLeft" ? -1 : 1);
  };

  const centre = islands.at(index);

  return (
    <div className="relative">
      <div
        ref={rootRef}
        role="region"
        aria-roledescription={t("roledescription")}
        aria-labelledby={labelledBy}
        aria-describedby="island-carousel-hint"
        tabIndex={0}
        data-testid="island-carousel"
        data-centre={centre?.slug}
        data-scene={isSceneVisible ? "ready" : "static"}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        className="@container relative h-56 cursor-grab touch-pan-y overflow-hidden rounded-sm outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:cursor-grabbing sm:h-72"
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 perspective-distant",
            isSceneVisible && "opacity-0 motion-safe:transition-opacity motion-safe:duration-700",
          )}
        >
          {islands.map((island, slide) => (
            <div
              key={island.slug}
              ref={(element) => {
                slides.current[slide] = element;
              }}
              data-slide={island.slug}
              className="absolute top-0 left-1/2 h-full w-[min(58cqw,18rem)] p-2"
              style={lookStyle(slideLook(offsetOf(slide, index, count)))}
            >
              <IslandPicture island={island.slug} />
            </div>
          ))}
        </div>
        {showScene && (
          <SceneErrorBoundary
            onError={() => {
              setOutcome("failed");
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <IslandCarouselScene
                islands={islands.map((island) => island.slug)}
                motion={motion}
                isActive={isActive}
                hasEffects={hasEffects}
                isFlying={isFlying}
                onFlown={onFlown}
                onReady={() => {
                  setOutcome("ready");
                }}
                onFail={() => {
                  setOutcome("failed");
                }}
              />
            </div>
          </SceneErrorBoundary>
        )}
        {/* After the flight the view fades to the sky, and the game takes over from it. */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 bg-linear-to-b from-sky-top to-sky-horizon opacity-0",
            isFlying &&
              isSceneVisible &&
              "opacity-100 motion-safe:transition-opacity motion-safe:delay-700 motion-safe:duration-300",
          )}
        />
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon-touch"
        aria-label={t("previous")}
        disabled={isFlying}
        className="absolute inset-y-0 left-1 z-20 my-auto"
        onClick={() => {
          go(-1);
        }}
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-touch"
        aria-label={t("next")}
        disabled={isFlying}
        className="absolute inset-y-0 right-1 z-20 my-auto"
        onClick={() => {
          go(1);
        }}
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </Button>
      <p id="island-carousel-hint" className="sr-only">
        {t("hint")}
      </p>
      <p aria-live="polite" className="sr-only">
        {hasMoved && centre ? t("position", { name: centre.name, index: index + 1, count }) : ""}
      </p>
    </div>
  );
}

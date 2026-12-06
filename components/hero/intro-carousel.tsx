"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
  useSyncExternalStore,
} from "react";
import { cardVariants } from "@/components/card";
import { DirectionVeil, type VeilState } from "@/components/hero/direction-veil";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { LazyCarouselScene } from "@/components/three/lazy-carousel-scene";
import { CourseLink } from "@/components/tracks/course-link";
import { DirectionIcon } from "@/components/direction-icon";
import { directionStyles } from "@/components/tracks/direction-style";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "@/i18n/navigation";
import type { DirectionId } from "@/lib/content";
import { CarouselDriver } from "@/lib/hero/driver";
import { easeInOutCubic, FLIGHT_SECONDS, recede } from "@/lib/hero/flight";
import { cardPose, cardTransform, slotAngle } from "@/lib/hero/ring";
import {
  claimReturnTrip,
  endReturnTrip,
  getReturnTrip,
  subscribeReturnTrip,
} from "@/lib/hero/return-trip";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

export type CarouselItem = {
  id: DirectionId;
  // The direction's short name, and its track's title and description.
  name: string;
  title: string;
  description: string;
  // The track's address, without a language.
  href: string;
  // What a screen reader hears when the island comes to the front from the keyboard.
  announcement: string;
};

type CarouselLabels = {
  // What the stage is, and how to use it.
  region: string;
  roleDescription: string;
  hint: string;
  // The list of links under it.
  links: string;
};

type IntroCarouselProps = { items: readonly CarouselItem[]; labels: CarouselLabels };

// How long the home page waits for the scene before it flies back without it.
const RETURN_WAIT_MS = 1500;
const FLIGHT_MS = FLIGHT_SECONDS * 1000;

// Where the CSS carousel draws card `index`: on the ring as the driver has turned it, and, in a
// flight, the chosen card coming forward and the others giving way.
function placeCard(driver: CarouselDriver, index: number) {
  const flight = driver.flight;
  const isChosen = flight?.index === index;
  const giveWay = flight && !isChosen ? recede(flight.progress) : null;
  const pose = cardPose(slotAngle(index, driver.spin.rotation), giveWay?.spread ?? 1);
  const approach = isChosen ? easeInOutCubic(flight.progress) : 0;
  const hover = driver.hovered === index && !flight ? 1.06 : 1;

  return {
    transform: cardTransform(
      { ...pose, y: pose.y + (0.5 - pose.y) * approach },
      (giveWay?.scale ?? 1 + 1.6 * approach) * hover,
    ),
    opacity: giveWay ? giveWay.opacity.toFixed(3) : "",
    zIndex: String(isChosen ? 20 : Math.round(pose.depth * 10)),
  };
}

// The hero's carousel: the four directions on a ring that turns by itself and under a finger, the
// mouse or the arrow keys; a click flies to one and opens its page. The server draws it as CSS
// cards, which stay for visitors without WebGL 2 or who prefer less motion; for everyone else the
// 3D scene takes over from them once the visitor shows interest.
export function IntroCarousel({ items, labels }: IntroCarouselProps) {
  const [driver] = useState(() => new CarouselDriver());
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const isCompact = useMediaQuery("(max-width: 767px), (pointer: coarse)");

  const subscribe = useCallback((listener: () => void) => driver.subscribe(listener), [driver]);
  const front = useSyncExternalStore(
    subscribe,
    () => driver.front,
    () => 0,
  );
  const hovered = useSyncExternalStore(
    subscribe,
    () => driver.hovered,
    () => null,
  );
  const returning = useSyncExternalStore(subscribeReturnTrip, getReturnTrip, () => null);
  const returnIndex = returning ? items.findIndex((item) => item.id === returning) : -1;

  // The scene starts on a sign of interest, or at once when the visitor comes back to it.
  const { hasStarted, isActive } = useDeferredScene(rootRef);
  const [isForced, setForced] = useState(false);
  if (returnIndex >= 0 && !isForced) setForced(true);
  const shouldStart = hasStarted || isForced;
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  // Asked only once the scene is about to start: the question itself costs a WebGL context.
  const canRender = useMemo(() => shouldStart && supportsWebGL2(), [shouldStart]);
  const showScene = canRender && !prefersStillness && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";

  const [leaving, setLeaving] = useState<number | null>(null);
  // The trip back whose veil is clearing: the camera has started to fly back out.
  const [clearedTrip, setClearedTrip] = useState<DirectionId | null>(null);
  // Set while a keyboard user turns the ring, so that a screen reader hears the island in front.
  const [isAnnouncing, setAnnouncing] = useState(false);

  const handleReady = useCallback(() => {
    setOutcome("ready");
  }, []);
  const handleFail = useCallback(() => {
    setOutcome("failed");
  }, []);

  useEffect(() => {
    driver.setStill(prefersStillness);
  }, [driver, prefersStillness]);

  // While the scene is not drawing, the CSS carousel is: the driver moves on in each frame and the
  // cards follow it, with transforms only, so nothing on the page shifts.
  useEffect(() => {
    if (isSceneVisible || !isActive) return;

    let frame = 0;
    const draw = (now: number) => {
      driver.tick(now);
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const { transform, opacity, zIndex } = placeCard(driver, index);
        card.style.transform = transform;
        card.style.opacity = opacity;
        card.style.zIndex = zIndex;
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [driver, isActive, isSceneVisible]);

  // A page that is hidden and shown again (the router keeps recent pages) starts at rest.
  useEffect(
    () => () => {
      clearTimeout(leaveTimer.current);
      driver.reset();
      setLeaving(null);
    },
    [driver],
  );

  // Coming back from a track page: the camera waits at its island, under the veil, until the
  // scene is up (or will not come), then flies back out as the veil clears.
  useEffect(() => {
    if (returnIndex < 0) return;
    claimReturnTrip();
    driver.arriveAt(returnIndex);
  }, [driver, returnIndex]);

  const sceneIsComing = showScene && !isSceneVisible;
  useEffect(() => {
    if (!returning) return;

    let done: ReturnType<typeof setTimeout> | undefined;
    const flyBack = () => {
      driver.comeBack();
      setClearedTrip(returning);
      done = setTimeout(endReturnTrip, FLIGHT_MS);
    };
    const wait = setTimeout(flyBack, sceneIsComing ? RETURN_WAIT_MS : 0);

    return () => {
      clearTimeout(wait);
      clearTimeout(done);
    };
  }, [driver, returning, sceneIsComing]);

  const open = useCallback(
    (index: number) => {
      const item = items.at(index);
      if (!item || !driver.open(index)) return;

      setLeaving(index);
      leaveTimer.current = setTimeout(
        () => {
          router.push(item.href, { transitionTypes: ["intro-enter"] });
        },
        prefersStillness ? 160 : FLIGHT_MS,
      );
    },
    [driver, items, prefersStillness, router],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || driver.isFlying) return;
    const stage = stageRef.current;
    if (!stage) return;

    let lastX = event.clientX;
    driver.grab(performance.now());
    const move = (moved: globalThis.PointerEvent) => {
      driver.drag(moved.clientX - lastX, stage.clientWidth, performance.now());
      lastX = moved.clientX;
    };
    const up = () => {
      driver.release();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setAnnouncing(true);
      driver.step(event.key === "ArrowRight" ? 1 : -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open(driver.front);
    }
  };

  // A plain click on a link flies there; any other (a new tab, a modifier) is left to the browser.
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    open(index);
  };

  const shown = items.at(hovered ?? front);
  const leavingTo = leaving === null ? undefined : items.at(leaving);
  const veil: { id: DirectionId; state: VeilState } | null = leavingTo
    ? { id: leavingTo.id, state: "rising" }
    : returning
      ? { id: returning, state: clearedTrip === returning ? "clearing" : "covering" }
      : null;

  return (
    <div ref={rootRef} data-testid="hero" data-scene={isSceneVisible ? "ready" : "static"}>
      <div
        ref={stageRef}
        role="group"
        aria-roledescription={labels.roleDescription}
        aria-label={labels.region}
        aria-describedby={hintId}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setAnnouncing(false);
        }}
        onPointerDown={handlePointerDown}
        data-testid="hero-stage"
        className="@container-size relative aspect-4/3 w-full cursor-grab touch-pan-y overflow-hidden rounded-xl border bg-linear-to-t from-sky-horizon to-sky-top select-none active:cursor-grabbing sm:aspect-16/9 lg:aspect-2/1"
      >
        <div
          aria-hidden="true"
          data-testid="hero-cards"
          className={cn(
            "absolute inset-0",
            isSceneVisible && "invisible transition-[visibility] delay-700",
          )}
        >
          {items.map(({ id, name }, index) => {
            const { icon } = directionStyles[id];
            const place = placeCard(driver, index);

            return (
              <div
                key={id}
                ref={(card) => {
                  cardRefs.current[index] = card;
                }}
                data-direction={id}
                onClick={() => {
                  if (!driver.wasDrag) open(index);
                }}
                onPointerEnter={() => {
                  driver.hover(index);
                }}
                onPointerLeave={() => {
                  if (driver.hovered === index) driver.hover(null);
                }}
                className={cn(
                  cardVariants({ padding: "compact", surface: "glass", direction: id }),
                  "group absolute top-0 left-0 flex w-[22cqw] min-w-24 cursor-pointer flex-col items-center gap-2 will-change-transform",
                )}
                style={place}
              >
                <DirectionIcon id={id} className={cn("size-[40%] max-h-16 min-h-8", icon)} />
                <span className="font-heading text-sm font-semibold sm:text-lg">{name}</span>
              </div>
            );
          })}
        </div>
        {showScene && (
          <SceneErrorBoundary onError={handleFail}>
            <LazyCarouselScene
              driver={driver}
              ids={items.map((item) => item.id)}
              isActive={isActive || driver.isFlying}
              isVisible={isSceneVisible}
              isCompact={isCompact}
              onReady={handleReady}
              onFail={handleFail}
              onOpen={open}
            />
          </SceneErrorBoundary>
        )}
      </div>
      <div className="mt-4 flex flex-col items-center gap-4 text-center">
        <div className="flex h-24 max-w-xl flex-col gap-1" data-testid="hero-caption">
          <p className="truncate font-heading text-lg font-semibold sm:text-xl">{shown?.title}</p>
          <p className="line-clamp-2 leading-7 text-muted-foreground">{shown?.description}</p>
        </div>
        <ul aria-label={labels.links} className="flex flex-wrap justify-center gap-2">
          {items.map(({ id, name, href }, index) => (
            <li key={id}>
              <CourseLink
                href={href}
                data-direction={id}
                onClick={(event) => {
                  handleLinkClick(event, index);
                }}
                onPointerEnter={() => {
                  driver.hover(index);
                }}
                onPointerLeave={() => {
                  if (driver.hovered === index) driver.hover(null);
                }}
                onFocus={() => {
                  driver.hover(index);
                }}
                onBlur={() => {
                  if (driver.hovered === index) driver.hover(null);
                }}
                className={cn(
                  "flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors hover:bg-muted",
                  (hovered ?? front) === index && directionStyles[id].border,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("size-2.5 rounded-full", directionStyles[id].dot)}
                />
                {name}
              </CourseLink>
            </li>
          ))}
        </ul>
        <p id={hintId} className="hidden text-sm text-muted-foreground sm:block">
          {labels.hint}
        </p>
      </div>
      <p aria-live="polite" className="sr-only">
        {isAnnouncing ? items.at(front)?.announcement : ""}
      </p>
      {veil && <DirectionVeil id={veil.id} state={veil.state} />}
    </div>
  );
}

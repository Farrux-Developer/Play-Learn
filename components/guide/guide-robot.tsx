"use client";

import { Lamp, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { GuideFace } from "@/components/guide/guide-face";
import { RichLine } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePathname } from "@/i18n/navigation";
import { gaze, guidePlaceOf, TIPS } from "@/lib/guide";
import { dayPart, readHour } from "@/lib/theme/daylight";
import { cn } from "@/lib/utils";
import { type GuideNews, useGuideStore } from "@/store/guide-store";

const HIDDEN_KEY = "play-learn:guide-hidden";
const MET_KEY = "play-learn:guide-met";
// How long something said unasked stays.
const SAY_MS = 7000;
// The pupils' reach, in the face's own units.
const REACH = 3.4;

function remembered(storage: "localStorage" | "sessionStorage", key: string): boolean {
  try {
    return window[storage].getItem(key) !== null;
  } catch {
    return false;
  }
}

function remember(storage: "localStorage" | "sessionStorage", key: string, isOn: boolean) {
  try {
    if (isOn) window[storage].setItem(key, "1");
    else window[storage].removeItem(key);
  } catch {
    // Private mode: it is asked again next time.
  }
}

type Gesture = "hop" | "cheer" | "shake" | "dance" | "wave";

// Its gestures, on the parts of the drawing (components/guide/guide-face.tsx).
function perform(face: SVGSVGElement, gesture: Gesture) {
  const move = (part: string, frames: Keyframe[], duration: number, iterations = 1) => {
    const node = face.querySelector<SVGGElement>(`[data-part="${part}"]`);
    node?.animate(frames, { duration, iterations, easing: "cubic-bezier(0.3, 0, 0.3, 1)" });
  };
  const turn = (degrees: number) => `rotate(${String(degrees)}deg)`;
  const hop = (height: number): Keyframe[] => [
    { transform: "none" },
    { transform: "translateY(3px) scale(1.05, 0.93)", offset: 0.2 },
    { transform: `translateY(-${String(height)}px) scale(0.97, 1.04)`, offset: 0.55 },
    { transform: "none" },
  ];
  const raise = (side: 1 | -1): Keyframe[] => [
    { transform: "none" },
    { transform: turn(side * 120), offset: 0.3 },
    { transform: turn(side * 90), offset: 0.5 },
    { transform: turn(side * 120), offset: 0.7 },
    { transform: "none" },
  ];

  if (gesture === "hop") move("body", hop(10), 420);
  if (gesture === "wave") move("arm-right", raise(-1), 1100);
  if (gesture === "shake") {
    move(
      "body",
      [0, -5, 5, -3, 0].map((degrees) => ({ transform: turn(degrees) })),
      520,
    );
  }
  if (gesture === "cheer" || gesture === "dance") {
    const times = gesture === "dance" ? 6 : 2;
    move("body", hop(18), 520, times);
    move("arm-left", raise(1), 1040, times / 2);
    move("arm-right", raise(-1), 1040, times / 2);
    move(
      "glow",
      [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
      520,
      times,
    );
  }
}

const GESTURES: Record<GuideNews, Gesture> = {
  won: "cheer",
  boss: "dance",
  wrong: "shake",
  seed: "cheer",
  allSeeds: "dance",
  konami: "dance",
  knocks: "hop",
  tour: "wave",
};

// The site's guide, a lantern robot in the corner of every page. Its eyes follow the pointer, it
// hops when it is pressed, cheers for a mission won, and says what helps on this very page: in a
// mission, the mission's own hints one after another. It speaks unasked only to greet once a visit
// and to answer what the visitor has just done, and it can be sent away. On a phone it stands on the
// right, where lines of text end, and covers less of them.
export default function GuideRobot() {
  const t = useTranslations("Guide");
  const pathname = usePathname();
  const place = guidePlaceOf(pathname);
  const isInGame = pathname.startsWith("/game/");
  const news = useGuideStore((state) => state.news);
  const help = useGuideStore((state) => state.help);
  const hints = useGuideStore((state) => state.hints);
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [isHidden, setHidden] = useState(() => remembered("localStorage", HIDDEN_KEY));
  const [line, setLine] = useState<{ text: string; isLasting: boolean }>();
  const said = useRef({ place, tip: 0 });
  const face = useRef<SVGSVGElement>(null);

  const act = useCallback(
    (gesture: Gesture) => {
      if (face.current && !isStill) perform(face.current, gesture);
    },
    [isStill],
  );

  // It says hello once a visit.
  useEffect(() => {
    if (isHidden || remembered("sessionStorage", MET_KEY)) return;
    const timer = setTimeout(() => {
      remember("sessionStorage", MET_KEY, true);
      // Over a phone's small screen, and over a game's world, it only waves.
      if (window.innerWidth >= 1024 && !isInGame) {
        // Someone who has asked it already keeps the answer.
        setLine((shown) => shown ?? { text: t(`hello.${dayPart(readHour())}`), isLasting: false });
      }
      act("wave");
    }, 900);

    return () => {
      clearTimeout(timer);
    };
  }, [act, isHidden, isInGame, t]);

  // It answers what has just happened.
  // The first check can finish while the guide chunk is still loading.
  const [heard, setHeard] = useState(isInGame && news?.kind === "wrong" ? null : news);
  if (news !== heard) {
    setHeard(news);
    if (news)
      setLine({
        text:
          news.kind === "wrong" && isInGame && hints.length > 0
            ? t("offer")
            : t(`news.${news.kind}`),
        isLasting: false,
      });
  }
  useEffect(() => {
    if (news) act(GESTURES[news.kind]);
  }, [news, act]);

  // What it says unasked goes by itself.
  useEffect(() => {
    if (!line || line.isLasting) return;
    const timer = setTimeout(() => {
      setLine(undefined);
    }, SAY_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [line]);

  // The eyes follow the pointer, and the body leans a little after them.
  useEffect(() => {
    const root = face.current;
    if (isStill || !root) return;
    const eyes = root.querySelector<SVGGElement>('[data-part="eyes"]');
    const lids = root.querySelector<SVGGElement>('[data-part="lids"]');
    if (lids) lids.style.transformOrigin = "50px 60px";
    let frame = 0;
    const look = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.getBoundingClientRect();
        const to = gaze(
          event.clientX - box.left - box.width / 2,
          event.clientY - box.top - box.height / 2,
          REACH,
        );
        if (eyes) eyes.style.transform = `translate(${to.x.toFixed(2)}px, ${to.y.toFixed(2)}px)`;
        root.style.transform = `rotate(${(to.x * 1.4).toFixed(2)}deg)`;
      });
    };
    const blink = setInterval(() => {
      lids?.animate(
        [{ transform: "scaleY(1)" }, { transform: "scaleY(0.08)" }, { transform: "scaleY(1)" }],
        { duration: 180 },
      );
    }, 3800);
    window.addEventListener("pointermove", look, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(blink);
      window.removeEventListener("pointermove", look);
    };
  }, [isStill, isHidden]);

  // Offer help once when a learner stalls on a guided action. Never move for them.
  const pendingStep = help?.move ? help.prompt : undefined;
  const offered = useRef(false);
  useEffect(() => {
    if (!pendingStep || isHidden || offered.current || !isInGame) return;
    const timer = setTimeout(() => {
      if (document.hidden) return;
      offered.current = true;
      setLine((current) => current ?? { text: t("offer"), isLasting: false });
    }, 30000);
    return () => {
      clearTimeout(timer);
    };
  }, [pendingStep, isHidden, isInGame, t]);
  const speak = () => {
    act("hop");
    const { current } = said;
    if (current.place !== place) said.current = { place, tip: 0 };
    const { tip } = said.current;
    const prompt = !line ? help?.prompt : undefined;
    if (!prompt) said.current.tip = tip + 1;
    const tips = [t(`tips.${place}.one`), t(`tips.${place}.two`), t(`tips.${place}.three`)];
    const hint = hints.length > 0 ? hints[tip % hints.length] : undefined;
    setLine({
      text: prompt ?? hint ?? tips[tip % TIPS],
      isLasting: true,
    });
  };

  const setAway = (isAway: boolean) => {
    remember("localStorage", HIDDEN_KEY, isAway);
    setHidden(isAway);
    setLine(undefined);
  };

  if (isHidden) {
    return (
      <aside
        aria-label={t("label")}
        className="fixed right-2 bottom-2 z-40 sm:right-auto sm:left-2 print:hidden"
      >
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          aria-label={t("call")}
          onClick={() => {
            setAway(false);
          }}
        >
          <Lamp aria-hidden="true" />
        </Button>
      </aside>
    );
  }

  return (
    <aside
      aria-label={t("label")}
      data-testid="guide"
      className="pointer-events-none fixed right-2 bottom-2 z-40 flex max-w-[calc(100vw-1rem)] flex-col-reverse items-end gap-1 sm:right-auto sm:bottom-4 sm:left-4 sm:items-start lg:flex-row lg:items-end lg:gap-2 print:hidden"
    >
      <button
        type="button"
        aria-label={t("ask")}
        data-testid="guide-robot"
        onClick={speak}
        className="pointer-events-auto h-16 w-14 shrink-0 cursor-pointer rounded-tile sm:h-24 sm:w-20"
      >
        <GuideFace ref={face} />
      </button>
      <div role="status" className="pointer-events-auto min-w-0 empty:hidden lg:mb-10">
        {line && (
          <div
            className={cn(
              "flex w-60 max-w-full flex-col gap-2 rounded-tile border bg-popover p-3 text-sm leading-6 text-popover-foreground shadow-lifted xl:w-72",
              "tile-lay",
            )}
          >
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1">
                <RichLine text={line.text} />
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon-touch"
                className="-mt-2 -mr-2 shrink-0"
                aria-label={t("close")}
                onClick={() => {
                  setLine(undefined);
                }}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            {help && (line.isLasting || line.text === t("offer")) && (
              <div className="flex flex-col gap-2">
                <Button
                  size="touch"
                  type="button"
                  onClick={() => {
                    help.reveal();
                    setLine(undefined);
                  }}
                >
                  {t("showStep")}
                </Button>
                {help.openHint && (
                  <Button
                    type="button"
                    variant="outline"
                    size="touch"
                    onClick={() => {
                      help.openHint?.();
                      setLine(undefined);
                    }}
                  >
                    {t("openHint")}
                  </Button>
                )}
                {help.move && (
                  <Button
                    size="touch"
                    type="button"
                    variant="outline"
                    onClick={() => {
                      help.reveal();
                      help.move?.();
                      act("hop");
                      setLine(undefined);
                    }}
                  >
                    {t("takeStep")}
                  </Button>
                )}
              </div>
            )}
            {line.isLasting && (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="touch" onClick={speak}>
                  {t("more")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="touch"
                  onClick={() => {
                    setAway(true);
                  }}
                >
                  {t("hide")}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

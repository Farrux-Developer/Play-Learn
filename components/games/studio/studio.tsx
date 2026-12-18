"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Lightbulb,
  Moon,
  Orbit,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  WandSparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  blueprint,
  corners,
  creatures,
  fits,
  habitats,
  homeOf,
  nearest,
  paints,
  type Feature,
} from "@/lib/games/studio";
import { useGuideStore } from "@/store/guide-store";
import { mountWorld, type Frame } from "./world";
import css from "./studio.module.css";

type Props = { forest: boolean; study: () => void };
const prompts: Feature[] = ["both", "colour", "ears"];
const origin = [50, 36];
const starPath = [
  [19, 45],
  [77, 47],
  [46, 32],
  [21, 49],
  [80, 32],
];
const slug = "orbit.html";
const title = "ORBIT";
const properties = ["HTML", "HTML", "background", "text-align", "border-radius", "JavaScript"];
const tags = ["w0", "w1", "w2", "w3", "w4", "w5", "w6", "w7"] as const;
const tips = ["tip0", "tip1", "tip2", "tip3", "tip4", "tip5", "w6", "w7"] as const;

function Scene({
  frame,
  swipe,
  children,
}: {
  frame: Omit<Frame, "angle">;
  swipe?: (i: number) => void;
  children: ReactNode;
}) {
  const t = useTranslations("GameKit");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0.16);
  const latest = useRef({ ...frame, angle });
  const renderer = useRef<ReturnType<typeof mountWorld>>(undefined);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    latest.current = { ...frame, angle };
    renderer.current?.wake();
  }, [frame, angle]);
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    renderer.current = mountWorld(node, () => latest.current);
    return () => {
      renderer.current?.dispose();
    };
  }, []);
  function rotate(n: number) {
    setAngle((a) => Math.min(0.92, Math.max(-0.92, a + n)));
  }
  return (
    <div className={css.scene}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={t(frame.forest ? "aiScene" : "webScene")}
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current === null || swipe) return;
          rotate((e.clientX - drag.current) / 170);
          drag.current = e.clientX;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerUp={(e) => {
          if (drag.current !== null && Math.abs(e.clientX - drag.current) > 36)
            swipe?.(e.clientX > drag.current ? 1 : 0);
          drag.current = null;
        }}
      />
      <div className={css.orbit}>
        <button
          aria-label={t("turnLeft")}
          onClick={() => {
            rotate(-0.36);
          }}
        >
          <ChevronLeft />
        </button>
        <Orbit size={18} aria-hidden />
        <button
          aria-label={t("turnRight")}
          onClick={() => {
            rotate(0.36);
          }}
        >
          <ChevronRight />
        </button>
      </div>
      {children}
    </div>
  );
}

function PagePreview({
  choices,
  launch,
  preview,
}: {
  choices: number[];
  launch: () => void;
  preview?: number;
}) {
  const t = useTranslations("GameKit");
  const step = choices.length;
  const background =
    paints[step === 2 && preview !== undefined ? preview : choices[2]] ?? "#f1f5ff";
  const borderRadius = corners[step === 4 && preview !== undefined ? preview : choices[4]] ?? 0;
  const ready = step === 6;
  const source = [
    "<h1>" + title + "</h1>",
    "<button>" + t("launch") + "</button>",
    "button { background: " + background + "; }",
    "body { text-align: center; }",
    "button { border-radius: " + String(borderRadius) + "px; }",
    'const button = document.querySelector("button");\nbutton.addEventListener("click", launch);',
  ];
  return (
    <div className={css.preview}>
      <div className={css.browser}>
        <i />
        <i />
        <i />
        <span>{slug}</span>
        <Code2 size={16} aria-hidden />
      </div>
      <div
        className={css.site}
        style={{
          textAlign:
            step >= 4
              ? "center"
              : step === 3 && preview !== undefined
                ? blueprint[3].blocks[preview]
                : "left",
        }}
      >
        {step > 0 ? <h1>{title}</h1> : <div className={css.slot}>{t("previewLab")}</div>}
        {step > 1 ? (
          <button
            data-launch=""
            style={{ background, borderRadius }}
            disabled={!ready}
            onClick={ready ? launch : undefined}
          >
            {t("launch")} <ArrowRight size={17} aria-hidden />
          </button>
        ) : (
          <div className={css.blank} />
        )}
      </div>
      {step > 0 && (
        <details className={css.code}>
          <summary>{t("sourceLab")}</summary>
          <pre>{source.slice(0, step).join("\n")}</pre>
        </details>
      )}
    </div>
  );
}

export function Studio(props: Props) {
  const [round, setRound] = useState(0);
  return (
    <Session
      key={round}
      {...props}
      replay={() => {
        setRound((n) => n + 1);
      }}
    />
  );
}
function Session({ forest, study, replay }: Props & { replay: () => void }) {
  const t = useTranslations("GameKit");
  const [choices, save] = useState<number[]>([]);
  const [preview, highlight] = useState<number>();
  const [dragging, drag] = useState<number>();
  const [feature, ask] = useState<Feature>();
  const [accurate, score] = useState(0);
  const [fixed, fix] = useState(false);
  const [wrong, miss] = useState(false);
  const [hint, show] = useState(false);
  const [stars, collect] = useState(0);
  const step = choices.length;
  const count = forest ? creatures.length : blueprint.length + 1;
  const flight = !forest && step === count;
  const won = forest ? step === count : stars === starPath.length;
  const specimen = creatures[Math.min(step, creatures.length - 1)];
  const training = forest
    ? choices.map((choice, i) => ({ ...creatures[i], nest: habitats[choice] }))
    : [];
  const answer = feature ? nearest(training, specimen, feature) : undefined;
  const needPrompt = forest && step >= 2 && !answer && !won;
  const tip = forest ? t("aiHint") : t(tips[step]);
  const target = forest ? habitats.indexOf(homeOf(specimen)) : (blueprint[step]?.correct ?? 0);
  const instruction = forest
    ? t(step === 0 ? "teach0" : step === 1 ? "teach1" : needPrompt ? "ask" : "chooseHome")
    : t(tags[step]);
  function choose(n: number) {
    if (won || flight || needPrompt) return;
    highlight(undefined);
    drag(undefined);
    if (forest ? n !== target : step < blueprint.length && !fits(step, n)) {
      miss(true);
      show(true);
      return;
    }
    if (forest) {
      fix(Boolean(answer && answer.nest !== habitats[n]));
      ask(undefined);
    }
    save([...choices, n]);
    miss(false);
    show(false);
  }
  function query(key: Feature) {
    if (!feature && nearest(training, specimen, key)?.nest === homeOf(specimen))
      score(accurate + 1);
    ask(key);
    fix(false);
    miss(false);
    show(false);
  }
  function catchStar() {
    collect((n) => Math.min(starPath.length, n + 1));
  }
  useEffect(() => {
    if (won) useGuideStore.getState().tell("won");
  }, [won]);
  useEffect(() => {
    if (won) return;
    useGuideStore.getState().setHelp({
      prompt: instruction,
      reveal: () => {
        show(true);
      },
      move: () => {
        if (flight) catchStar();
        else if (needPrompt) query("ears");
        else choose(target);
      },
    });
    return () => {
      useGuideStore.getState().setHelp(null);
    };
  });
  const direction = choices[step - 1] === 0 ? -1 : 1;
  const tint =
    paints[!forest && step === 2 && preview !== undefined ? preview : choices[2]] ?? "#ff805a";
  const flyingTo = starPath[stars];
  return (
    <section
      className={css.stage}
      data-studio={forest ? "forest" : "city"}
      data-step={step}
      data-won={won}
      aria-label={t(forest ? "aiTitle" : "webTitle")}
    >
      <div className={css.header}>
        <span>
          <Sparkles size={18} aria-hidden /> {t(forest ? "aiTitle" : "webTitle")}
        </span>
        <div className={css.progress}>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} data-lit={step > i} />
          ))}
        </div>
        <b>
          {flight ? (
            <>
              <Star size={16} aria-hidden />
              {stars} / {starPath.length}
            </>
          ) : (
            <>
              {step} / {count}
            </>
          )}
        </b>
        <button aria-label={t("resetLab")} onClick={replay}>
          <RotateCcw size={18} aria-hidden />
        </button>
      </div>
      <Scene
        frame={{
          forest,
          step: step + stars,
          complete: won,
          specimen,
          tint,
          direction,
          flight: flight
            ? { from: starPath[stars - 2] ?? origin, to: starPath[stars - 1] ?? origin }
            : undefined,
          previous: forest && step ? creatures[step - 1] : undefined,
        }}
        swipe={
          forest && !won
            ? (n) => {
                choose(n);
              }
            : undefined
        }
      >
        {forest && !won && (
          <>
            <span className={css.ears}>{t(specimen.ears < 0.5 ? "shortEar" : "longEar")}</span>
            <div className={css.homes}>
              {habitats.map((home, i) => (
                <button
                  data-home={home}
                  disabled={needPrompt}
                  key={home}
                  onClick={() => {
                    choose(i);
                  }}
                >
                  {i === 0 ? <Sun aria-hidden /> : <Moon aria-hidden />}
                  {t(home)}
                </button>
              ))}
            </div>
          </>
        )}
        {flight && !won && (
          <button
            className={css.star}
            style={{ left: String(flyingTo[0]) + "%", top: String(flyingTo[1]) + "%" }}
            data-star={stars}
            aria-label={t("starTarget")}
            onClick={catchStar}
          >
            <Star fill="currentColor" size={34} aria-hidden />
          </button>
        )}
      </Scene>
      <div className={css.console}>
        {won ? (
          <div className={css.end} role="status">
            <div className={css.award}>
              <Star />
              <Star />
              <Star />
            </div>
            <h2>{t(forest ? "forestDone" : "buildDone", { count: String(accurate) })}</h2>
            <button className={css.primary} onClick={study}>
              {t("practiceLab")} <ArrowRight aria-hidden />
            </button>
            <button onClick={replay}>
              <RotateCcw size={18} aria-hidden />
              {t("againLab")}
            </button>
          </div>
        ) : (
          <>
            <div className={css.label}>
              {forest ? (
                <>
                  <WandSparkles size={17} aria-hidden />
                  {t("examples")} · {step}
                </>
              ) : (
                <>
                  <Code2 size={17} aria-hidden />
                  {properties[step] ?? slug}
                </>
              )}
            </div>
            <div role="status">
              <h2 key={step}>{instruction}</h2>
              {answer && (
                <p className={css.feedback}>
                  {t("match", { home: t(answer.nest), n: String(training.indexOf(answer) + 1) })}
                </p>
              )}
              {fixed && (
                <p className={css.feedback}>
                  <Check size={18} aria-hidden /> {t("corrected")}
                </p>
              )}
            </div>
            {forest ? (
              <>
                {step >= 2 && (
                  <div className={css.prompts}>
                    {prompts.map((key) => (
                      <button
                        key={key}
                        data-prompt={key}
                        aria-pressed={feature === key}
                        onClick={() => {
                          query(key);
                        }}
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                )}
                <div className={css.samples}>
                  {creatures.map((creature, i) => {
                    const nest = training.at(i)?.nest;
                    return (
                      <span
                        key={i}
                        data-match={answer !== undefined && training[i] === answer}
                        title={nest ? t(nest) : undefined}
                      >
                        {nest ? (
                          <b style={{ color: "hsl(" + String(creature.hue) + " 100% 77%)" }}>
                            {nest === "moon" ? <Moon size={18} /> : <Sun size={18} />}
                          </b>
                        ) : (
                          i + 1
                        )}
                      </span>
                    );
                  })}
                </div>
                <p className={css.note}>{t("modelLab")}</p>
              </>
            ) : (
              <>
                {step < blueprint.length && (
                  <div className={css.blocks}>
                    {blueprint[step].blocks.map((block, i) => (
                      <button
                        data-block={i}
                        key={i}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData("text/plain", block);
                          drag(i);
                        }}
                        onDragEnd={() => {
                          drag(undefined);
                          highlight(undefined);
                        }}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") highlight(i);
                        }}
                        onPointerLeave={() => {
                          highlight(undefined);
                        }}
                        onFocus={() => {
                          highlight(i);
                        }}
                        onBlur={() => {
                          highlight(undefined);
                        }}
                        onClick={() => {
                          choose(i);
                        }}
                        data-hint={hint && blueprint[step].correct === i}
                        style={
                          step === 2
                            ? { background: block, color: "#091932" }
                            : step === 4
                              ? { borderRadius: corners[i] }
                              : undefined
                        }
                      >
                        {block}
                      </button>
                    ))}
                  </div>
                )}
                {!flight && (
                  <div
                    data-drop=""
                    className={dragging === undefined ? undefined : css.drop}
                    onDragOver={(event) => {
                      if (dragging !== undefined) event.preventDefault();
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (dragging !== undefined) choose(dragging);
                    }}
                  >
                    <PagePreview
                      preview={preview}
                      choices={choices}
                      launch={() => {
                        choose(0);
                      }}
                    />
                  </div>
                )}
              </>
            )}
            {hint ? (
              <p className={css.tip} role="status">
                {wrong && t("tryLab")} {tip}
              </p>
            ) : (
              <button
                className={css.hint}
                onClick={() => {
                  show(true);
                }}
              >
                <Lightbulb size={17} aria-hidden />
                {t("labHint")}
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

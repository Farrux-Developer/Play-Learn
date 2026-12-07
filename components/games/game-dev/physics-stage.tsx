"use client";

import { useLocale, useMessages, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { LabView } from "@/components/games/game-dev/lab-view";
import { runTexts } from "@/components/games/game-dev/sentences";
import { CodeEditor } from "@/components/lesson/code-editor";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import {
  GRAVITIES,
  KNOB_VALUES,
  type Knob,
  PLANETS,
  type PhysicsStage as Stage,
  type TuneStage,
} from "@/content/games/game-dev";
import { useMediaQuery } from "@/hooks/use-media-query";
import { decimal } from "@/lib/games/format";
import { progressOf } from "@/lib/games/game-dev/judge";
import { type StageRun, runTune } from "@/lib/games/game-dev/run";
import { RunTimeout, runInWorker } from "@/lib/games/game-dev/runner";
import { parseSettings, settingsKey } from "@/lib/games/game-dev/source";
import { durationOf } from "@/lib/games/game-dev/view";
import { useDraftStore } from "@/store/draft-store";

// Where the host's check shows the run it made: the stage registers a function that takes the
// work it ran (code, or the settings as `settingsKey` writes them) and the result.
export type ShowRun = (work: string, result: StageRun) => void;

type PhysicsStageProps = {
  stage: Stage;
  draftKey: string;
  onChange: () => void;
  onProgress: (progress: { done: number; total: number }) => void;
  onCheck: () => void;
  register: (show: ShowRun | null) => void;
};

type KnobProps = {
  knob: Knob;
  value: number;
  onChange: (value: number) => void;
};

// A slider over the values a knob offers. It moves by position, so that gravity steps from planet
// to planet; its text says the value itself.
function KnobSlider({ knob, value, onChange }: KnobProps) {
  const t = useTranslations("Game.physics");
  const locale = useLocale();
  const values = KNOB_VALUES[knob];
  const index = Math.max(0, values.indexOf(value));
  const id = `physics-${knob}`;
  const text = (() => {
    switch (knob) {
      case "gravity": {
        const planet = PLANETS.at(GRAVITIES.findIndex((gravity) => gravity === value)) ?? "earth";
        return t("gravityValue", { planet: t(`planets.${planet}`), value: decimal(value, locale) });
      }
      case "jump":
      case "speed":
        return t("speedValue", { value: decimal(value, locale) });
      case "grip":
        return t("gripValue", { value: decimal(value, locale, 2) });
    }
  })();

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium">
          {t(`knobs.${knob}`)}
        </label>
        <output htmlFor={id} className="font-mono text-sm">
          {text}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={values.length - 1}
        step={1}
        value={index}
        aria-valuetext={text}
        onChange={(event) => {
          onChange(values.at(Number(event.target.value)) ?? value);
        }}
        className="h-11 w-full cursor-pointer accent-primary"
      />
    </div>
  );
}

// The work of the stage as it stands: the code, or the settings as text.
function workOf(stage: Stage, draft: string | undefined): string {
  return stage.kind === "code"
    ? (draft ?? stage.starter)
    : settingsKey(parseSettings(draft, stage));
}

// A stage of Physics Lab: the lab, what the last run did, and under it the sliders or the
// learner's code.
export function PhysicsStage({
  stage,
  draftKey,
  onChange,
  onProgress,
  onCheck,
  register,
}: PhysicsStageProps) {
  const t = useTranslations("Game.physics");
  const locale = useLocale();
  const messages = useMessages();
  const draft = useDraftStore((state) => state.drafts[draftKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const work = workOf(stage, draft);
  const [shown, setShown] = useState<{ work: string; result: StageRun } | null>(null);
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState<"idle" | "running" | "tooLong">("idle");
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // A run of other work no longer describes the lab.
  const result = shown?.work === work ? shown.result : null;
  const runs = result?.runs ?? [];
  const end = Math.max(0, ...runs.map(durationOf));
  const shownTime = reducedMotion ? end : Math.min(time, end);

  const show = useCallback<ShowRun>(
    (ranWork, ran) => {
      setShown({ work: ranWork, result: ran });
      setTime(0);
      setStatus("idle");
      setAnnouncement(t("finished"));
    },
    [t],
  );

  useEffect(() => {
    register(show);

    return () => {
      register(null);
    };
  }, [register, show]);

  // The run plays out in real time.
  useEffect(() => {
    if (!result || reducedMotion) return;
    const last = Math.max(0, ...result.runs.map(durationOf));
    let begin: number | null = null;
    let request = requestAnimationFrame(function tick(now) {
      begin ??= now;
      const next = Math.min(last, (now - begin) / 1000);
      setTime(next);
      if (next < last) request = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(request);
    };
  }, [result, reducedMotion]);

  useEffect(() => {
    onProgress(progressOf(stage, result));
  }, [stage, result, onProgress]);

  const save = (value: string) => {
    saveDraft(draftKey, value);
    onChange();
  };

  const setKnob = (tune: TuneStage, knob: Knob, value: number) => {
    save(settingsKey({ ...parseSettings(draft, tune), [knob]: value }));
  };

  const runNow = () => {
    if (stage.kind === "tune") {
      show(work, runTune(stage, parseSettings(draft, stage)));
      return;
    }
    setStatus("running");
    setAnnouncement(t("running"));
    runInWorker(stage, work).then(
      (ran) => {
        show(work, ran);
      },
      (error: unknown) => {
        if (!(error instanceof RunTimeout)) console.warn(error);
        setStatus("tooLong");
        setAnnouncement(t("tooLong"));
      },
    );
  };

  const isRated = stage.kind === "code" && stage.rates.length > 1;
  const lines = result ? runTexts(stage, result, { locale, messages }) : [];

  return (
    <div className="flex flex-col gap-4">
      <figure className="flex flex-col gap-2">
        <LabView course={stage.course} runs={runs} time={shownTime} />
        <figcaption className="flex flex-col gap-1 text-sm text-muted-foreground">
          <span>{t("legend.lab")}</span>
          <span>{t("legend.marks")}</span>
          {stage.course.beams.length > 0 && <span>{t("legend.beam")}</span>}
          {isRated && <span>{t("legend.rates")}</span>}
        </figcaption>
      </figure>

      <div data-testid="lab-stats" className="flex flex-col gap-1 text-sm font-medium">
        {result ? (
          lines.map((line) => (
            <p key={line} className="whitespace-pre-line">
              {line}
            </p>
          ))
        ) : (
          <p>{status === "tooLong" ? t("tooLong") : t("notRun")}</p>
        )}
      </div>

      {stage.kind === "tune" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {stage.knobs.map((knob) => (
            <KnobSlider
              key={knob}
              knob={knob}
              value={parseSettings(draft, stage)[knob] ?? KNOB_VALUES[knob].at(0) ?? 0}
              onChange={(value) => {
                setKnob(stage, knob, value);
              }}
            />
          ))}
        </div>
      ) : (
        <>
          <section aria-labelledby="physics-api" className="flex flex-col gap-2 text-sm">
            <h3 id="physics-api" className="font-medium">
              {t("apiTitle")}
            </h3>
            <RichText text={t(`api.${stage.fn}`)} />
          </section>
          <CodeEditor
            id="physics-code"
            label={t("editor")}
            value={work}
            onChange={save}
            onRun={onCheck}
          />
        </>
      )}

      <Button
        type="button"
        size="touch"
        variant="secondary"
        className="self-start"
        disabled={status === "running"}
        onClick={runNow}
      >
        {status === "running" ? t("running") : t("run")}
      </Button>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

"use client";

import { Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useState } from "react";
import { LossChart } from "@/components/games/ai/loss-chart";
import { PetWorld } from "@/components/games/ai/pet-world";
import { Button } from "@/components/ui/button";
import {
  type AiStage as Stage,
  EPOCHS,
  type NeuronSettings,
  type NeuronStage,
  RATES,
  type TrainStage,
  WEIGHT_LIMIT,
  WEIGHT_STEP,
} from "@/content/games/ai";
import { useMediaQuery } from "@/hooks/use-media-query";
import { decimal } from "@/lib/games/format";
import { measure, neuronWeights, progressOf } from "@/lib/games/ai/judge";
import { type Settings, type Training, initialWeights } from "@/lib/games/ai/network";
import { parseNeuron, parseSettings, snapWeight } from "@/lib/games/ai/source";
import { TrainingTimeout, trainInWorker } from "@/lib/games/ai/trainer";
import { useDraftStore } from "@/store/draft-store";

// How long the pet's learning plays out on screen, frame by frame; at once under reduced motion.
const PLAY_MS = 1200;

// Where the host's check shows its own training: the stage registers a function that takes it.
export type ShowTraining = (key: string, training: Training) => void;

export const settingsKey = (settings: Settings) => JSON.stringify(settings);

type Progress = (progress: { done: number; total: number }) => void;

type SliderProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  text: string;
  onChange: (value: number) => void;
};

function Slider({ id, label, value, min, max, step, text, onChange }: SliderProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm">
          {text}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className="h-11 w-full cursor-pointer accent-primary"
      />
    </div>
  );
}

function Stepper({
  id,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const t = useTranslations("Game.ai");

  return (
    <div className="flex flex-col gap-1">
      <span id={id} className="text-sm font-medium">
        {t("hidden")}
      </span>
      <div role="group" aria-labelledby={id} className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          aria-label={t("fewer")}
          disabled={value <= min}
          onClick={() => {
            onChange(value - 1);
          }}
        >
          <Minus aria-hidden="true" />
        </Button>
        <output aria-live="polite" className="min-w-8 text-center font-mono text-lg">
          {value}
        </output>
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          aria-label={t("more")}
          disabled={value >= max}
          onClick={() => {
            onChange(value + 1);
          }}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function Legend({ hasCheck }: { hasCheck: boolean }) {
  const t = useTranslations("Game.ai");

  return (
    <figcaption className="flex flex-col gap-1 text-sm text-muted-foreground">
      <span>{t("legend")}</span>
      <span>{t("axes")}</span>
      <span>{t("wrongKey")}</span>
      {hasCheck && <span>{t("checkKey")}</span>}
      <span>{t("brainKey")}</span>
    </figcaption>
  );
}

type StageProps<S> = {
  stage: S;
  draftKey: string;
  onChange: () => void;
  onProgress: Progress;
};

// Stage 1: one neuron whose three weights the learner sets by hand, and sees at once.
function NeuronStageView({ stage, draftKey, onChange, onProgress }: StageProps<NeuronStage>) {
  const t = useTranslations("Game.ai");
  const locale = useLocale();
  const id = useId();
  const draft = useDraftStore((state) => state.drafts[draftKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const settings = parseNeuron(draft, stage);
  const weights = neuronWeights(settings);
  const { correct, total } = measure(weights, stage.fruit);

  useEffect(() => {
    onProgress({ done: correct, total });
  }, [correct, total, onProgress]);

  const set = (key: keyof NeuronSettings, value: number) => {
    saveDraft(draftKey, JSON.stringify({ ...settings, [key]: snapWeight(value) }));
    onChange();
  };

  return (
    <div className="flex flex-col gap-4">
      <figure className="flex flex-col gap-2">
        <div
          data-testid="pet-world"
          className="relative aspect-[16/9] w-full overflow-hidden rounded-tile border"
        >
          <PetWorld weights={weights} fruit={stage.fruit} />
        </div>
        <Legend hasCheck={false} />
      </figure>
      <p data-testid="pet-stats" className="text-sm font-medium" aria-live="polite">
        {t("correct", { correct, total })}
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {(["colour", "softness", "bias"] as const).map((key) => (
          <Slider
            key={key}
            id={`${id}-${key}`}
            label={t(key)}
            value={settings[key]}
            min={-WEIGHT_LIMIT}
            max={WEIGHT_LIMIT}
            step={WEIGHT_STEP}
            text={decimal(settings[key], locale, 1)}
            onChange={(value) => {
              set(key, value);
            }}
          />
        ))}
      </div>
    </div>
  );
}

// Stages 2 to 4: the pet trains itself, with the rate, the brain and the steps the learner chose.
function TrainStageView({
  stage,
  draftKey,
  onChange,
  onProgress,
  register,
}: StageProps<TrainStage> & { register: (show: ShowTraining | null) => void }) {
  const t = useTranslations("Game.ai");
  const locale = useLocale();
  const id = useId();
  const draft = useDraftStore((state) => state.drafts[draftKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const settings = parseSettings(draft, stage);
  const key = settingsKey(settings);
  const [result, setResult] = useState<{ key: string; training: Training } | null>(null);
  const [frame, setFrame] = useState(0);
  const [status, setStatus] = useState<"idle" | "training" | "tooLong">("idle");
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // A training of other settings no longer describes the pet.
  const training = result?.key === key ? result.training : null;
  const frames = training?.frames ?? [];
  const lastFrame = Math.max(0, frames.length - 1);
  const shownFrame = reducedMotion ? lastFrame : Math.min(frame, lastFrame);
  const weights = frames[shownFrame] ?? initialWeights(settings.hidden);
  const measured = training ? measure(training.weights, stage.fruit, stage.check) : null;

  const show = useCallback<ShowTraining>(
    (trainedKey, trained) => {
      setResult({ key: trainedKey, training: trained });
      setFrame(0);
      setStatus("idle");
      const trainedResult = measure(trained.weights, stage.fruit, stage.check);
      setAnnouncement(
        t("trained", {
          correct: trainedResult.correct,
          total: trainedResult.total,
          loss: decimal(trainedResult.loss, locale, 2),
        }),
      );
    },
    [t, stage, locale],
  );

  useEffect(() => {
    register(show);

    return () => {
      register(null);
    };
  }, [register, show]);

  // The learning plays out frame by frame.
  useEffect(() => {
    if (!training || reducedMotion) return;
    let start: number | null = null;
    let request = requestAnimationFrame(function tick(now) {
      start ??= now;
      const next = Math.min(lastFrame, Math.floor(((now - start) / PLAY_MS) * lastFrame));
      setFrame(next);
      if (next < lastFrame) request = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(request);
    };
  }, [training, lastFrame, reducedMotion]);

  const progressKey = measured
    ? `${String(measured.correct)}-${String(measured.checkCorrect)}-${String(measured.loss)}`
    : "none";
  useEffect(() => {
    onProgress(
      measured
        ? progressOf(stage.goal, measured)
        : progressOf(stage.goal, {
            correct: 0,
            total: stage.fruit.length,
            loss: Infinity,
            checkCorrect: 0,
            checkTotal: stage.check.length,
          }),
    );
    // `progressKey` stands for `measured`, which is a new object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressKey, stage, onProgress]);

  const change = (next: Partial<Settings>) => {
    saveDraft(draftKey, JSON.stringify({ ...settings, ...next }));
    onChange();
  };

  const trainNow = () => {
    setStatus("training");
    setAnnouncement(t("training"));
    trainInWorker(settings, stage.fruit, stage.check).then(
      (trained) => {
        show(key, trained);
      },
      (error: unknown) => {
        if (!(error instanceof TrainingTimeout)) console.warn(error);
        setStatus("tooLong");
        setAnnouncement(t("tooLong"));
      },
    );
  };

  const rateIndex = Math.max(
    0,
    RATES.findIndex((value) => value === settings.rate),
  );
  const epochIndex = Math.max(
    0,
    EPOCHS.findIndex((value) => value === settings.epochs),
  );
  const hasCheck = stage.check.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <figure className="flex flex-col gap-2">
        <div
          data-testid="pet-world"
          className="relative aspect-[16/9] w-full overflow-hidden rounded-tile border"
        >
          <PetWorld weights={weights} fruit={stage.fruit} check={stage.check} />
        </div>
        <Legend hasCheck={hasCheck} />
      </figure>

      <div data-testid="pet-stats" className="flex flex-col gap-1 text-sm font-medium">
        {measured ? (
          <>
            <p>{t("correct", { correct: measured.correct, total: measured.total })}</p>
            <p>{t("loss", { loss: decimal(measured.loss, locale, 2) })}</p>
            {hasCheck && (
              <p>
                {t("checkCorrect", {
                  correct: measured.checkCorrect,
                  total: measured.checkTotal,
                })}
              </p>
            )}
          </>
        ) : (
          <p>{status === "tooLong" ? t("tooLong") : t("untrained")}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {stage.controls.includes("rate") && (
          <Slider
            id={`${id}-rate`}
            label={t("rate")}
            value={rateIndex}
            min={0}
            max={RATES.length - 1}
            step={1}
            text={decimal(settings.rate, locale)}
            onChange={(index) => {
              change({ rate: RATES[index] ?? settings.rate });
            }}
          />
        )}
        {stage.controls.includes("hidden") && (
          <Stepper
            id={`${id}-hidden`}
            value={settings.hidden}
            min={stage.minHidden}
            max={stage.maxHidden}
            onChange={(hidden) => {
              change({ hidden });
            }}
          />
        )}
        {stage.controls.includes("epochs") && (
          <Slider
            id={`${id}-epochs`}
            label={t("epochs")}
            value={epochIndex}
            min={0}
            max={EPOCHS.length - 1}
            step={1}
            text={String(settings.epochs)}
            onChange={(index) => {
              change({ epochs: EPOCHS[index] ?? settings.epochs });
            }}
          />
        )}
      </div>

      <Button
        type="button"
        size="touch"
        variant="secondary"
        className="self-start"
        disabled={status === "training"}
        onClick={trainNow}
      >
        {status === "training" ? t("training") : t("train")}
      </Button>

      {training && (
        <section aria-labelledby={`${id}-chart`} className="flex flex-col gap-2">
          <h3 id={`${id}-chart`} className="text-sm font-medium">
            {t("chartTitle")}
          </h3>
          <LossChart
            train={training.trainLoss}
            check={training.checkLoss}
            goal={stage.goal.measure === "loss" ? stage.goal.below : undefined}
          />
          <p className="text-sm text-muted-foreground">
            {t("chartTrain")} {hasCheck && t("chartCheck")}{" "}
            {stage.goal.measure === "loss" &&
              t("chartGoal", { goal: decimal(stage.goal.below, locale) })}
          </p>
        </section>
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

type AiStageProps = StageProps<Stage> & { register: (show: ShowTraining | null) => void };

// A stage of Neuro-Pet Trainer: the pet's world, and the learner's controls under it.
export function AiStage({ stage, register, ...props }: AiStageProps) {
  return stage.kind === "neuron" ? (
    <NeuronStageView stage={stage} {...props} />
  ) : (
    <TrainStageView stage={stage} register={register} {...props} />
  );
}

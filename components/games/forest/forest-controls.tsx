"use client";

import { useTranslations } from "next-intl";
import { type KeyboardEvent, useId, useRef } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { BerryIcon } from "@/components/games/forest/berry-icon";
import { SliderRow, StepsRow } from "@/components/games/mission/slider-row";
import { GameEditor } from "@/components/games/game-editor";
import { Button } from "@/components/ui/button";
import {
  type ForestMission,
  type LabelMission,
  type OracleIntent,
  type OraclePhrase,
  oracleIntents,
} from "@/content/forest-schema";
import {
  EPOCHS,
  FLOOR_LIMIT,
  FLOOR_STEP,
  INTERCEPT_RANGE,
  RATES,
  SAMPLE_STEP,
  SLOPE_RANGE,
  WEIGHT_LIMIT,
  WEIGHT_STEP,
} from "@/content/games/forest";
import { features } from "@/lib/games/forest/berries";
import { nestColours } from "@/lib/games/forest/scene";
import type { Settings } from "@/lib/games/forest/network";
import {
  type Basket,
  type ForestAnswer,
  snapFloor,
  snapIntercept,
  snapRed,
  snapSlope,
  snapWeight,
} from "@/lib/games/forest/source";
import { cn } from "@/lib/utils";

// The number on a hollow's swatch: dark on every one of the four clays, in both themes.
const INK = "#33261f";

type ControlsProps = {
  mission: ForestMission;
  answer: ForestAnswer;
  onAnswer: (answer: ForestAnswer) => void;
  // The berry or the card the learner is about to sort.
  selected: number;
  onSelect: (index: number) => void;
  cards: readonly OraclePhrase[];
  onRun: () => void;
};

// The next thing not sorted yet after `index`, round the end of the list; `index` when none is left.
function nextUnsorted(sorted: readonly unknown[], index: number): number {
  for (let step = 1; step < sorted.length; step += 1) {
    const at = (index + step) % sorted.length;
    if (sorted[at] === null) return at;
  }

  return index;
}

// Moves the choice in a list of buttons with the arrows, Home and End, and the focus with it.
function arrowTarget(key: string, index: number, count: number): number | undefined {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index + count - 1) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;

  return undefined;
}

function Baskets({
  mission,
  labels,
  selected,
  onSelect,
  onLabels,
}: {
  mission: LabelMission;
  labels: readonly Basket[];
  selected: number;
  onSelect: (index: number) => void;
  onLabels: (labels: readonly Basket[]) => void;
}) {
  const t = useTranslations("Game.forest");
  const keysId = useId();
  const list = useRef<HTMLDivElement>(null);
  const focus = (index: number) => {
    onSelect(index);
    list.current?.querySelectorAll<HTMLButtonElement>("button")[index]?.focus();
  };
  const put = (basket: 0 | 1, keepsFocus: boolean) => {
    const next = labels.map((label, index) => (index === selected ? basket : label));
    onLabels(next);
    // While the berries are being sorted the choice runs on by itself; a correction stays put.
    const to = labels[selected] === null ? nextUnsorted(next, selected) : selected;
    if (keepsFocus) focus(to);
    else onSelect(to);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const to = arrowTarget(event.key, selected, labels.length);
    if (to !== undefined) {
      event.preventDefault();
      focus(to);
    } else if (event.code === "KeyE") put(1, true);
    else if (event.code === "KeyP") put(0, true);
  };
  const nameOf = (basket: Basket) =>
    t(`baskets.${basket === 1 ? "edible" : basket === 0 ? "poisonous" : "unsorted"}`);

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={list}
        role="group"
        aria-label={t("berries")}
        aria-describedby={keysId}
        className="flex flex-wrap gap-1.5"
        onKeyDown={onKeyDown}
      >
        {mission.berries.map((berry, index) => {
          const basket = labels[index] ?? null;

          return (
            <button
              key={index}
              type="button"
              tabIndex={index === selected ? 0 : -1}
              aria-pressed={index === selected}
              aria-label={t("berry", { number: index + 1, basket: nameOf(basket) })}
              data-basket={basket ?? "none"}
              onClick={() => {
                onSelect(index);
              }}
              className={cn(
                "grid size-11 place-items-center rounded-sm border bg-background",
                index === selected ? "border-wood bg-accent" : "border-transparent",
              )}
            >
              <BerryIcon berry={berry} basket={basket} />
            </button>
          );
        })}
      </div>
      <p id={keysId} className="text-sm text-muted-foreground">
        {t("berryKeys")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="touch"
          variant="secondary"
          onClick={() => {
            put(1, false);
          }}
        >
          <span aria-hidden="true" className="size-3 rounded-sm bg-success" />
          {t("putEdible")}
        </Button>
        <Button
          type="button"
          size="touch"
          variant="secondary"
          onClick={() => {
            put(0, false);
          }}
        >
          <span aria-hidden="true" className="size-3 bg-destructive" />
          {t("putPoisonous")}
        </Button>
      </div>
    </div>
  );
}

function Cards({
  cards,
  intents,
  selected,
  onSelect,
  onIntents,
}: {
  cards: readonly OraclePhrase[];
  intents: readonly (OracleIntent | null)[];
  selected: number;
  onSelect: (index: number) => void;
  onIntents: (intents: readonly (OracleIntent | null)[]) => void;
}) {
  const t = useTranslations("Game.forest");
  const keysId = useId();
  const list = useRef<HTMLUListElement>(null);
  const focus = (index: number) => {
    onSelect(index);
    const button = list.current?.querySelectorAll<HTMLButtonElement>("button")[index];
    button?.focus();
  };
  const put = (intent: OracleIntent, keepsFocus: boolean) => {
    const next = intents.map((known, index) => (index === selected ? intent : known));
    onIntents(next);
    const to = intents[selected] === null ? nextUnsorted(next, selected) : selected;
    if (keepsFocus) focus(to);
    else onSelect(to);
  };
  const nameOf = (intent: OracleIntent | null) =>
    intent === null ? t("baskets.unsorted") : t(`intents.${intent}`);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-tile border border-wood bg-accent p-4 text-center font-medium">
        {cards[selected]?.text}
      </p>
      <div className="grid grid-cols-2 gap-2">
        {oracleIntents.map((intent, index) => (
          <Button
            key={intent}
            type="button"
            size="touch"
            variant="secondary"
            onClick={() => {
              put(intent, false);
            }}
          >
            <span
              aria-hidden="true"
              className="grid size-5 place-items-center rounded-sm border font-mono text-xs"
              style={{ backgroundColor: nestColours[index], color: INK }}
            >
              {index + 1}
            </span>
            {t(`intents.${intent}`)}
            <span className="tabular-nums">
              {intents.filter((known) => known === intent).length}
            </span>
          </Button>
        ))}
      </div>
      <ul
        ref={list}
        aria-label={t("cards")}
        aria-describedby={keysId}
        className="flex max-h-56 flex-col gap-1 overflow-y-auto rounded-tile border p-1"
        onKeyDown={(event) => {
          const to = arrowTarget(event.key, selected, cards.length);
          const intent = oracleIntents.find((_, index) => String(index + 1) === event.key);
          if (to !== undefined) {
            event.preventDefault();
            focus(to);
          } else if (intent !== undefined) put(intent, true);
        }}
      >
        {cards.map((card, index) => (
          <li key={card.text}>
            <button
              type="button"
              tabIndex={index === selected ? 0 : -1}
              aria-pressed={index === selected}
              aria-label={t("card", { text: card.text, intent: nameOf(intents[index] ?? null) })}
              data-intent={intents[index] ?? "none"}
              onClick={() => {
                onSelect(index);
              }}
              className={cn(
                "flex min-h-11 w-full items-center justify-between gap-3 rounded-sm px-3 text-left text-sm",
                index === selected && "bg-accent",
              )}
            >
              <span>{card.text}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {nameOf(intents[index] ?? null)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p id={keysId} className="text-sm text-muted-foreground">
        {t("cardKeys")}
      </p>
    </div>
  );
}

function TrainingSettings({
  controls,
  bounds,
  settings,
  onSettings,
}: {
  controls: readonly ("rate" | "hidden" | "epochs")[];
  bounds: { min: number; max: number };
  settings: Settings;
  onSettings: (settings: Settings) => void;
}) {
  const t = useTranslations("Game.forest");

  return (
    <div className="flex flex-col gap-2">
      {controls.includes("hidden") && (
        <SliderRow
          label={t("hidden")}
          value={settings.hidden}
          min={bounds.min}
          max={bounds.max}
          step={1}
          onChange={(hidden) => {
            onSettings({ ...settings, hidden });
          }}
        />
      )}
      {controls.includes("rate") && (
        <StepsRow
          label={t("rate")}
          values={RATES}
          value={settings.rate}
          onChange={(rate) => {
            onSettings({ ...settings, rate });
          }}
        />
      )}
      {controls.includes("epochs") && (
        <StepsRow
          label={t("epochs")}
          values={EPOCHS}
          value={settings.epochs}
          onChange={(epochs) => {
            onSettings({ ...settings, epochs });
          }}
        />
      )}
    </div>
  );
}

// What the learner sets in a mission, whatever its kind. Everything here works with a mouse, a
// finger and the keyboard; a click in the 3D world is a second way to the same thing.
export function ForestControls({
  mission,
  answer,
  onAnswer,
  selected,
  onSelect,
  cards,
  onRun,
}: ControlsProps) {
  const t = useTranslations("Game.forest");
  const editorId = useId();

  if (mission.kind === "label" && answer.kind === "label") {
    return (
      <Baskets
        mission={mission}
        labels={answer.labels}
        selected={selected}
        onSelect={onSelect}
        onLabels={(labels) => {
          onAnswer({ kind: "label", labels });
        }}
      />
    );
  }
  if (answer.kind === "centroid") {
    const { totems } = answer;

    return (
      <div className="flex flex-col gap-4">
        {(["edible", "poisonous"] as const).map((kind) => (
          <fieldset key={kind} className="flex flex-col gap-1">
            <legend className="mb-1 font-medium">{t(`totems.${kind}`)}</legend>
            {(["hue", "spots"] as const).map((feature) => (
              <SliderRow
                key={feature}
                label={t(`features.${feature}`)}
                value={totems[kind][feature]}
                min={-FLOOR_LIMIT}
                max={FLOOR_LIMIT}
                step={FLOOR_STEP}
                onChange={(value) => {
                  onAnswer({
                    kind: "centroid",
                    totems: { ...totems, [kind]: { ...totems[kind], [feature]: snapFloor(value) } },
                  });
                }}
              />
            ))}
          </fieldset>
        ))}
      </div>
    );
  }
  if (mission.kind === "knn" && answer.kind === "knn") {
    return (
      <StepsRow
        label={t("k")}
        values={mission.ks}
        value={answer.k}
        onChange={(k) => {
          onAnswer({ kind: "knn", k });
        }}
      />
    );
  }
  if (answer.kind === "line") {
    const { line } = answer;

    return (
      <div className="flex flex-col gap-2">
        <SliderRow
          label={t("slope")}
          value={line.w}
          min={SLOPE_RANGE[0]}
          max={SLOPE_RANGE[1]}
          step={FLOOR_STEP}
          onChange={(w) => {
            onAnswer({ kind: "line", line: { ...line, w: snapSlope(w) } });
          }}
        />
        <SliderRow
          label={t("intercept")}
          value={line.b}
          min={INTERCEPT_RANGE[0]}
          max={INTERCEPT_RANGE[1]}
          step={FLOOR_STEP}
          onChange={(b) => {
            onAnswer({ kind: "line", line: { ...line, b: snapIntercept(b) } });
          }}
        />
      </div>
    );
  }
  if (mission.kind === "descent" && answer.kind === "descent") {
    return (
      <StepsRow
        label={t("rate")}
        values={mission.rates}
        value={answer.rate}
        onChange={(rate) => {
          onAnswer({ kind: "descent", rate });
        }}
      />
    );
  }
  if (answer.kind === "code") {
    return (
      <GameEditor
        id={editorId}
        label="JavaScript"
        value={answer.source}
        onChange={(source) => {
          onAnswer({ kind: "code", source });
        }}
        onRun={onRun}
        task={mission.kind === "code" ? mission : undefined}
      />
    );
  }
  if (answer.kind === "neuron") {
    const { neuron } = answer;

    return (
      <div className="flex flex-col gap-2">
        {(
          [
            ["hue", t("weightHue")],
            ["spots", t("weightSpots")],
            ["bias", t("bias")],
          ] as const
        ).map(([key, label]) => (
          <SliderRow
            key={key}
            label={label}
            value={neuron[key]}
            min={-WEIGHT_LIMIT}
            max={WEIGHT_LIMIT}
            step={WEIGHT_STEP}
            onChange={(value) => {
              onAnswer({ kind: "neuron", neuron: { ...neuron, [key]: snapWeight(value) } });
            }}
          />
        ))}
      </div>
    );
  }
  if (mission.kind === "train" && answer.kind === "train") {
    return (
      <TrainingSettings
        controls={mission.controls}
        bounds={{ min: mission.minHidden, max: mission.maxHidden }}
        settings={answer.settings}
        onSettings={(settings) => {
          onAnswer({ kind: "train", settings });
        }}
      />
    );
  }
  if (answer.kind === "features") {
    return (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-medium">{t("featuresLabel")}</legend>
        {features.map((feature) => (
          <ChoiceRow key={feature}>
            <input
              type="checkbox"
              className={choiceInput}
              checked={answer.features.includes(feature)}
              onChange={(event) => {
                const isOn = event.target.checked;
                onAnswer({
                  kind: "features",
                  features: features.filter((known) =>
                    known === feature ? isOn : answer.features.includes(known),
                  ),
                });
              }}
            />
            {t(`features.${feature}`)}
          </ChoiceRow>
        ))}
      </fieldset>
    );
  }
  if (mission.kind === "gather" && answer.kind === "gather") {
    return (
      <ul className="flex flex-col gap-2">
        {mission.groves.map((_, grove) => (
          <li key={grove}>
            <ChoiceRow>
              <input
                type="checkbox"
                className={choiceInput}
                checked={answer.groves.includes(grove)}
                onChange={() => {
                  onAnswer(toggleGrove(answer, grove));
                }}
              />
              {t("collect", { number: grove + 1 })}
            </ChoiceRow>
          </li>
        ))}
      </ul>
    );
  }
  if (mission.kind === "fairness" && answer.kind === "fairness") {
    return (
      <SliderRow
        label={t("sample")}
        value={answer.red}
        text={t("sampleValue", { red: answer.red, blue: mission.sample - answer.red })}
        min={0}
        max={mission.sample}
        step={SAMPLE_STEP}
        onChange={(red) => {
          onAnswer({ kind: "fairness", red: snapRed(red, mission.sample) });
        }}
      />
    );
  }
  if (mission.kind === "oracle" && answer.kind === "oracle") {
    return (
      <div className="flex flex-col gap-5">
        <Cards
          cards={cards}
          intents={answer.intents}
          selected={selected}
          onSelect={onSelect}
          onIntents={(intents) => {
            onAnswer({ ...answer, intents });
          }}
        />
        <TrainingSettings
          controls={mission.controls}
          bounds={{ min: 0, max: mission.maxHidden }}
          settings={answer.settings}
          onSettings={(settings) => {
            onAnswer({ ...answer, settings });
          }}
        />
      </div>
    );
  }

  return null;
}

// A grove visited, or left out again.
export function toggleGrove(
  answer: Extract<ForestAnswer, { kind: "gather" }>,
  grove: number,
): ForestAnswer {
  return {
    kind: "gather",
    groves: answer.groves.includes(grove)
      ? answer.groves.filter((known) => known !== grove)
      : [...answer.groves, grove].sort((a, b) => a - b),
  };
}

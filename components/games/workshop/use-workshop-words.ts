"use client";

import { useLocale, useTranslations } from "next-intl";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { type Knob, PLANETS, KNOB_VALUES } from "@/content/workshop-schema";
import { decimal } from "@/lib/games/format";
import type { Checked } from "@/lib/games/workshop/check";
import type { Measured, Outcome, Problem, Verdict } from "@/lib/games/workshop/judge";
import { describeError } from "@/lib/sandbox/errors";

const round = (value: number, digits = 0) => Number(value.toFixed(digits));

// What World Workshop measured, in words: the sliders' values, what a run did, what keeps a mission
// from its goal, and the number beside each line of the checklist.
export function useWorkshopWords() {
  const t = useTranslations("Game.workshop");
  const tSandbox = useTranslations("Sandbox");
  const locale = useLocale();
  const number = (value: number, digits?: number) => decimal(value, locale, digits);

  // A slider's value as it is read.
  const knobValue = (knob: Knob, value: number): string => {
    const text = number(value);
    switch (knob) {
      case "gravity":
        return t("values.gravity", {
          planet: t(`planets.${PLANETS[KNOB_VALUES.gravity.indexOf(value)] ?? "earth"}`),
          value: text,
        });
      case "jump":
      case "speed":
      case "enemySpeed":
        return t("values.speed", { value: text });
      case "grip":
      case "smoothing":
        return t("values.share", { value: text });
      case "mass":
        return t("values.mass", { value: text });
      case "force":
        return t("values.force", { value: text });
      case "coyote":
      case "buffer":
        return t("values.ms", { value: text });
      case "gap1":
      case "gap2":
      case "gap3":
      case "gap4":
      case "height":
      case "distance":
        return t("values.metres", { value: text });
      case "fov":
      case "light":
        return t("values.degrees", { value: text });
      case "checkpoints":
        return t("values.checkpoints", { count: value });
    }
  };

  const outcome = (found: Outcome): string => {
    switch (found.kind) {
      case "fellShort":
      case "fellLong":
      case "short":
      case "long":
        // Never "0.0 m": a miss shows as at least a tenth of a metre.
        return t(`outcomes.${found.kind}`, { by: number(Math.max(0.1, found.by), 1) });
      case "late":
      case "early":
        return t(`outcomes.${found.kind}`, {
          at: Number.isFinite(found.at) ? number(found.at, 1) : "∞",
          expected: number(found.expected, 1),
        });
      default:
        return t(`outcomes.${found.kind}`);
    }
  };

  const problem = (found: Problem): string => {
    switch (found.kind) {
      case "missing":
        return t("problems.missing", { name: found.name });
      case "thrown":
        return t("problems.thrown", {
          reason: describeError(
            Object.assign(new Error(found.message), { name: found.name }),
            sandboxMessages(tSandbox),
          ),
        });
      case "run": {
        const text = outcome(found.outcome);

        return found.rate === null ? text : t("atRate", { rate: found.rate, outcome: text });
      }
    }
  };

  // What was measured for one line of the checklist; nothing where the line says it all.
  const note = ({ goal }: Verdict, measured: Measured): string | undefined => {
    const { reached, cases, cleared, finished, deaths, sectionDeaths, coinsReached } = measured;
    const { framing, pattern, contrast, colliderOff, attack } = measured;
    switch (goal.kind) {
      case "reach":
        return reached && reached.total > 1 ? t("measured.reached", reached) : undefined;
      case "cases":
        return cases && t("measured.cases", cases);
      case "bots":
        return cleared === undefined ? undefined : t("measured.cleared", { cleared });
      case "finish":
      case "deaths":
        return finished && deaths
          ? t("measured.finished", {
              skill: t(`skills.${goal.skill}`),
              percent: round(finished[goal.skill] ?? 0),
              deaths: round(deaths[goal.skill] ?? 0, 1),
            })
          : undefined;
      case "rising":
      case "spread":
        return sectionDeaths && t("measured.sections", { deaths: sectionDeaths.join(" · ") });
      case "reachable":
        return coinsReached && t("measured.coins", coinsReached);
      case "inFrame":
        return framing && t("measured.frame", { inside: framing.inside, total: framing.total });
      case "smooth":
        return framing && t("measured.heroMove", { percent: round(framing.heroMove, 1) });
      case "heroSize":
        return framing && t("measured.heroSize", { percent: round(framing.heroSize, 1) });
      case "pattern":
        return (
          pattern &&
          t("measured.pattern", {
            mean: number(pattern.meanError, 3),
            max: number(pattern.maxError, 2),
          })
        );
      case "contrast":
        return contrast === undefined
          ? undefined
          : t("measured.contrast", { ratio: number(contrast, 1) });
      case "colliders":
        return colliderOff === undefined
          ? undefined
          : t("measured.colliderOff", { by: number(colliderOff, 2) });
      case "allocations":
        return attack && t("measured.allocations", { count: attack.afterWarmup });
      case "drawCalls":
        return attack && t("measured.drawCalls", { count: attack.drawCalls });
      default:
        return undefined;
    }
  };

  const codeError = ({ error }: Checked): string | undefined =>
    error ? problem(error) : undefined;

  return { knobValue, outcome, problem, note, codeError, number };
}

// The sentences of Physics Lab: what a run did, and what keeps a stage from its goal. The stage
// shows them under the lab, and the host's check shows the same ones as its verdict.

import { type Locale, type Messages, createTranslator } from "next-intl";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import type { PhysicsStage } from "@/content/games/game-dev";
import { decimal } from "@/lib/games/format";
import { type Outcome, type Problem, outcomesOf, problemsOf } from "@/lib/games/game-dev/judge";
import type { StageRun } from "@/lib/games/game-dev/run";
import { describeError } from "@/lib/sandbox/errors";

type PageMessages = Pick<Messages, "Game" | "Sandbox">;

export type Speaker = {
  locale: Locale;
  messages: PageMessages;
};

function translators({ locale, messages }: Speaker) {
  return {
    t: createTranslator({ locale, messages, namespace: "Game.physics" }),
    sandbox: createTranslator({ locale, messages, namespace: "Sandbox" }),
  };
}

// Metres and seconds, to one decimal.
const one = (value: number, locale: Locale) => decimal(value, locale, 1);

function outcomeText(outcome: Outcome, speaker: Speaker): string {
  const { t } = translators(speaker);
  const { locale } = speaker;
  switch (outcome.kind) {
    case "goal":
    case "bonked":
    case "flew":
    case "timeout":
    case "broken":
      return t(`outcomes.${outcome.kind}`);
    case "fellShort":
    case "fellLong":
    case "short":
    case "long":
      // Never "0.0 m": a miss shows as at least a tenth of a metre.
      return t(`outcomes.${outcome.kind}`, { by: one(Math.max(0.1, outcome.by), locale) });
    case "late":
    case "early":
      return t(`outcomes.${outcome.kind}`, {
        at: one(outcome.at, locale),
        expected: one(outcome.expected, locale),
      });
  }
}

function withRate(text: string, rate: number | null, speaker: Speaker): string {
  if (rate === null) return text;
  const { t } = translators(speaker);

  return t("atRate", { rate, outcome: text });
}

function errorText(error: { name: string; message: string }, speaker: Speaker): string {
  const { sandbox } = translators(speaker);

  return describeError(
    Object.assign(new Error(error.message), { name: error.name }),
    sandboxMessages(sandbox),
  );
}

// A problem as the check's verdict says it.
function problemText(problem: Problem, speaker: Speaker): string {
  const { t } = translators(speaker);
  switch (problem.kind) {
    case "missing":
      return t("problems.missing", { name: problem.name });
    case "thrown":
      return t("problems.thrown", { reason: errorText(problem.error, speaker) });
    case "run":
      return withRate(outcomeText(problem.outcome, speaker), problem.rate, speaker);
  }
}

export function problemTexts(stage: PhysicsStage, result: StageRun, speaker: Speaker): string[] {
  return problemsOf(stage, result).map((problem) => problemText(problem, speaker));
}

// What each run of a result did, one sentence each, for under the lab: the goal too.
export function runTexts(stage: PhysicsStage, result: StageRun, speaker: Speaker): string[] {
  const { t } = translators(speaker);
  if (result.error?.kind === "missing") {
    return [t("stopped", { reason: t("problems.missing", { name: result.error.name }) })];
  }
  if (result.error) return [t("stopped", { reason: errorText(result.error, speaker) })];
  const rated = stage.kind === "code" && stage.rates.length > 1;

  return result.runs.map((run) =>
    withRate(
      outcomesOf(stage.course, run, result.reference)
        .map((outcome) => outcomeText(outcome, speaker))
        .join(" "),
      rated ? run.rate : null,
      speaker,
    ),
  );
}

"use client";

import { useTranslations } from "next-intl";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import type { CodeError } from "@/lib/games/compile";
import {
  type Example,
  type FloorProblem,
  type RaceProblem,
  type RackProblem,
  describeFault,
} from "@/lib/games/warehouse/judge";
import type { Floor, LayoutProblem } from "@/lib/games/warehouse/layout";
import type { RaceError } from "@/lib/games/warehouse/race";
import type { Cause, Fault } from "@/lib/games/warehouse/simulate";

// The errors that the warehouse itself throws into the learner's code, by their codes.
const ownErrors = {
  busy: "busy",
  timeout: "timeout",
  "too-many-calls": "tooManyCalls",
  "no-rack": "noRack",
  "rack-down": "rackDown",
} as const;

const isOwnError = (message: string): message is keyof typeof ownErrors =>
  Object.hasOwn(ownErrors, message);

const clip = (text: string) => (text.length > 48 ? `${text.slice(0, 47)}…` : text);

// What the warehouse found, in words: every problem of a verdict as sentences, in the mission's own
// names for its places.
export function useSentences(places: Readonly<Record<string, string>>, floor?: Floor) {
  const t = useTranslations("Game.warehouse");
  const tSandbox = useTranslations("Sandbox");
  const placeOf = (id: string) => places[id] ?? id;

  const cause = (name: Cause) => t(`causes.${name}`);

  const codeError = (error: CodeError) =>
    error.kind === "thrown" && isOwnError(error.message)
      ? t(`errors.${ownErrors[error.message]}`)
      : describeFault(error, sandboxMessages(tSandbox));

  const fault = (found: Fault, node: string): string => {
    if (found.kind === "thrown") return codeError(found);
    const kind = floor?.nodes.find(({ id }) => id === node)?.kind;
    const value = clip(found.value);
    if (kind === "gate") return t("faults.route", { value });
    if (kind === "guard") return t("faults.authorize", { value });
    if (kind === "balancer") return t("faults.pick", { value });

    return t("faults.respond", { value });
  };

  const layout = (problem: LayoutProblem): string => {
    const name = (kind: "gate" | "guard" | "desk" | "cache" | "queue" | "worker") =>
      t(`machines.${kind}`);
    switch (problem.kind) {
      case "unknownPad":
        return t("problems.layout.unknownPad", { pad: problem.pad });
      case "padTaken":
        return t("problems.layout.padTaken", { place: placeOf(problem.pad) });
      case "notInTray":
        return t("problems.layout.notInTray", { machine: t(`machines.${problem.machine}`) });
      case "notAccepted":
        return t("problems.layout.notAccepted", {
          machine: t(`machines.${problem.machine}`),
          place: placeOf(problem.pad),
        });
      case "overBudget":
        return t("problems.layout.overBudget", {
          machine: t(`machines.${problem.machine}`),
          used: problem.used,
          allowed: problem.allowed,
        });
      case "needs":
        return t("problems.layout.needs", {
          machine: t(`machines.${problem.machine}`),
          count: problem.count,
          placed: problem.placed,
        });
      case "noExit":
      case "unreachable":
      case "fork":
        return t(`problems.layout.${problem.kind}`, { place: placeOf(problem.node) });
      case "noTarget":
        return t("problems.layout.noTarget", {
          place: placeOf(problem.node),
          to: problem.to === "" ? name("desk") : problem.to,
        });
      case "field":
        return t("problems.layout.field", {
          field: t(`inspector.fields.${problem.field}`),
          place: placeOf(problem.node),
        });
    }
  };

  const example = (item: Example): string => {
    const { method, path, status, body, expected } = item;
    const line = !expected
      ? t("problems.exampleGot", { method, path, status: String(status) })
      : expected.status === status
        ? t("problems.exampleBody", {
            method,
            path,
            status: String(status),
            body: clip(body),
            expected: String(expected.status),
            expectedBody: clip(expected.body),
          })
        : t("problems.example", {
            method,
            path,
            status: String(status),
            expected: String(expected.status),
          });

    return item.fault ? `${line} ${fault(item.fault, item.at)}` : line;
  };

  const examples = ({ examples: shown, more }: { examples: Example[]; more: number }) => [
    ...shown.map(example),
    ...(more > 0 ? [t("problems.more", { count: more })] : []),
  ];

  const drops = (items: readonly { node: string; cause: Cause; count: number }[]) =>
    items.map((drop) =>
      t("problems.dropAt", {
        place: placeOf(drop.node),
        count: drop.count,
        cause: cause(drop.cause),
      }),
    );

  const floorProblem = (problem: FloorProblem): string[] => {
    switch (problem.kind) {
      case "code":
        return [
          problem.error.kind === "missing"
            ? t("faults.missing", { place: placeOf(problem.node), name: problem.error.name })
            : t("problems.code", {
                place: placeOf(problem.node),
                reason: codeError(problem.error),
              }),
        ];
      case "layout":
        return [layout(problem.problem)];
      case "answers":
        return [
          problem.want === undefined
            ? t("problems.answers", { wrong: problem.wrong, of: problem.of })
            : t("problems.answersWant", {
                want: String(problem.want),
                wrong: problem.wrong,
                of: problem.of,
              }),
          ...examples(problem),
        ];
      case "served":
        return [
          t("problems.served", { ok: problem.ok, of: problem.of, atLeast: problem.atLeast }),
          ...examples(problem),
        ];
      case "dropped":
        return [
          t("problems.dropped", { count: problem.count, atMost: problem.atMost }),
          ...drops(problem.drops),
        ];
      case "slow":
        return [
          problem.measure === "mean"
            ? t("problems.slowMean", {
                ms: problem.ms,
                atMost: problem.atMost,
                queries: problem.queries,
              })
            : t("problems.slowP95", { ms: problem.ms, atMost: problem.atMost }),
          ...drops(problem.drops),
        ];
      case "queries":
        return [
          t("problems.queries", {
            count: problem.count,
            requests: problem.requests,
            atMost: problem.atMost,
          }),
        ];
      case "stale":
        return [t("problems.stale", { count: problem.count }), ...examples(problem)];
      case "leak":
        return [
          t("problems.leak", { place: placeOf(problem.reaches), count: problem.count }),
          ...examples(problem),
        ];
      case "unpaid":
      case "doubleCharge":
        return [
          t(`problems.${problem.kind}`, {
            count: problem.count,
            orders: problem.orders.join(", "),
          }),
        ];
      case "calls":
        return [t("problems.calls", { most: problem.most, atMost: problem.atMost })];
      case "fell":
        return [
          t("problems.fell", {
            place: placeOf(problem.node),
            ok: problem.ok,
            of: problem.of,
            atLeast: problem.atLeast,
          }),
        ];
      case "oversold":
        return [
          t("problems.oversold", {
            key: problem.key,
            place: placeOf(problem.rack),
            value: problem.value,
          }),
        ];
    }
  };

  const rackProblem = (problem: RackProblem): string[] =>
    problem.kind === "sql"
      ? [t("problems.sql", { message: problem.message })]
      : [
          t("problems.scan", { table: problem.table }),
          ...(problem.detail === null ? [] : [t("problems.plan", { detail: problem.detail })]),
        ];

  const raceError = (error: RaceError): string => {
    switch (error.kind) {
      case "sql":
        return t("race.errors.sql", { message: error.message });
      case "tooManySteps":
        return t("race.errors.tooManySteps", { steps: error.steps, limit: error.limit });
      default:
        return t(`race.errors.${error.kind}`);
    }
  };

  const raceProblem = (problem: RaceProblem): string[] => {
    if (problem.kind === "race") return [raceError(problem.error)];
    if (problem.kind === "sequential") return [t("problems.sequential")];

    return [t("problems.interleaving", { order: orderText(problem.order) })];
  };

  return { placeOf, cause, layout, floorProblem, rackProblem, raceProblem, codeError };
}

// An order of the robots' steps, as their numbers.
export const orderText = (order: readonly number[]) =>
  order.map((robot) => String(robot + 1)).join(" → ");

export type Sentences = ReturnType<typeof useSentences>;

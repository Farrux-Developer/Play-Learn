"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { MissionVerdict } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import type { WorkshopLevel, WorkshopMission } from "@/content/workshop-schema";
import type { Checked } from "@/lib/games/workshop/check";
import { isWon, problemsOf, verdictsOf } from "@/lib/games/workshop/judge";
import type { WorkshopRequest } from "@/lib/games/workshop/run";

// The check of a mission, the same for every kind: runs it, judges it, keeps what it measured for
// the scene to replay, and tells the game of a win.
export function useWorkshopCheck(
  mission: WorkshopMission,
  context: MissionPlayContext,
  // The level the runs are judged on, for what went wrong in words.
  level?: WorkshopLevel,
) {
  const t = useTranslations("Game.workshop");
  const tSandbox = useTranslations("Sandbox");
  const say = useWorkshopWords();
  const [verdict, setVerdict] = useState<MissionVerdict>({ state: "idle" });
  const [checked, setChecked] = useState<Checked>();
  // Grows by one on every win: the camera swings round the level.
  const [circle, setCircle] = useState(0);
  // The mission is mounted afresh for each round: a check that ends after it has gone is not shown.
  const isGone = useRef(false);

  useEffect(() => {
    isGone.current = false;

    return () => {
      isGone.current = true;
    };
  }, []);

  // Runs a request without judging it: undefined when the code did not even run, or when the mission
  // has been left meanwhile. The verdict says why.
  const measure = async (request: WorkshopRequest): Promise<Checked | undefined> => {
    setVerdict({ state: "checking" });
    // The compiler and the workers load with the first check, and not before.
    const { checkWorkshop } = await import("@/lib/games/workshop/runner");
    const outcome = await checkWorkshop(request, sandboxMessages(tSandbox));
    if (isGone.current) return undefined;
    if (outcome.kind === "failed") {
      setVerdict({
        state: "stopped",
        message:
          outcome.reason === "compile"
            ? t("compileFailed", { message: outcome.text })
            : outcome.reason === "timeout"
              ? t("tooLong")
              : t("checkFailed"),
      });

      return undefined;
    }
    setVerdict({ state: "idle" });

    return outcome.checked;
  };

  const run = async (request: WorkshopRequest, excerpt?: string): Promise<Checked | undefined> => {
    const result = await measure(request);
    if (!result) return undefined;
    setChecked(result);
    if (isWon(mission.goals, result.measured)) {
      setVerdict({ state: "won" });
      setCircle((value) => value + 1);
      context.onWon(excerpt);
    } else setVerdict({ state: "wrong" });

    return result;
  };

  return {
    verdict,
    checked,
    circle,
    run,
    measure,
    // There is nothing to run yet: not a win, and the page says why.
    refuse: () => {
      setVerdict({ state: "wrong" });
    },
    // The draft changed: what was checked is no longer what stands there.
    forget: () => {
      setChecked(undefined);
      if (verdict.state !== "checking") setVerdict({ state: "idle" });
    },
    // The checklist of `measured`: a check's, or what the page measured while the learner set it.
    judge: (result: Checked | undefined) => {
      if (!result) return { met: mission.goals.map(() => undefined), notes: [], problems: [] };
      const verdicts = verdictsOf(mission.goals, result.measured);
      const within = mission.goals.find((goal) => goal.kind === "sameTime")?.within;

      return {
        met: verdicts.map(({ met }) => met),
        notes: verdicts.map((item) => say.note(item, result.measured)),
        problems:
          result.error || level
            ? (level ? problemsOf(level, result, within) : result.error ? [result.error] : []).map(
                say.problem,
              )
            : [],
      };
    },
  };
}

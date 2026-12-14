"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import { CodeEditor } from "@/components/lesson/code-editor";
import { RichLine } from "@/components/lesson/rich-text";
import type {
  FormulaMission,
  LoopMission,
  StepMission,
  WorkshopMissionWords,
} from "@/content/workshop-schema";
import type { Checked } from "@/lib/games/workshop/check";
import { workshopDraftKey } from "@/lib/games/workshop/draft";
import { hoodOfEngine } from "@/lib/games/workshop/hood";
import { type Show, formulaShow, loopShow, stepShow } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";

type CodeMission = FormulaMission | StepMission | LoopMission;

function showOf(mission: CodeMission, checked: Checked | undefined): Show {
  // A run of code that stopped is no run: the robots stay where they start.
  const result = checked?.error ? undefined : checked;
  switch (mission.fn) {
    case "jumpSpeedFor":
      return formulaShow(mission, result?.runs);
    case "frame":
      return loopShow(mission, result?.traces);
    default:
      return stepShow(mission, result?.runs);
  }
}

// The learner's own function, without the types and constants that the mission wrote above it.
const excerptOf = (source: string) =>
  source.slice(Math.max(0, source.lastIndexOf("\nfunction "))).trim();

// A code mission of World Workshop: the learner writes the function the engine calls, and the
// robots run by it: one per ledge, or one per frame rate, side by side. The code runs in a worker,
// on "Check" only.
export function CodePlay({
  mission,
  words,
  label,
  context,
}: {
  mission: CodeMission;
  words: WorkshopMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.workshop");
  const { number } = useWorkshopWords();
  const key = workshopDraftKey(mission.id);
  const source = useDraftStore((state) => state.drafts[key]) ?? mission.starter;
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const level = "level" in mission ? mission.level : undefined;
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(
    mission,
    context,
    level,
  );
  const { met, notes, problems } = judge(checked);
  const show = useMemo(() => showOf(mission, checked), [mission, checked]);
  const names = useMemo(() => {
    if (mission.fn === "jumpSpeedFor") {
      return mission.goals.flatMap((goal) =>
        goal.kind === "ledges"
          ? goal.heights.map((height) => t("values.metres", { value: number(height) }))
          : [],
      );
    }
    const rates = mission.fn === "frame" ? mission.traces.map(({ hz }) => hz) : mission.rates;

    return rates.length > 1 ? rates.map((rate) => t("runners.rate", { rate })) : undefined;
  }, [mission, t, number]);
  const check = () => void run({ kind: "code", mission, draft: source }, excerptOf(source));

  return (
    <MissionFrame
      game="workshop"
      words={words}
      label={label}
      isBug={mission.isBug === true}
      isBoss={false}
      context={context}
      met={met}
      notes={notes}
      problems={problems}
      verdict={verdict}
      onCheck={check}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={[...notes.filter((note) => note !== undefined), ...problems].join(" ")}
          circle={circle}
          names={names}
        />
      }
    >
      <details className="rounded-tile border" open>
        <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">
          {t("apiTitle")}
        </summary>
        <p className="border-t p-3 text-sm leading-6 text-muted-foreground">
          <RichLine text={t(`api.${mission.fn}`)} />
        </p>
      </details>
      <CodeEditor
        id="workshop-code"
        label={t("editor")}
        fileName="game.ts"
        value={source}
        onChange={(value) => {
          saveDraft(key, value);
          forget();
        }}
        onRun={check}
      />
      <CodeHood isAround code={hoodOfEngine(mission.fn)} />
    </MissionFrame>
  );
}

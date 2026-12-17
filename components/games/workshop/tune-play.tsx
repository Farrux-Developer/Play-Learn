"use client";

import { Earth, Moon, MoveUpRight, ArrowUpRight, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SliderRow } from "@/components/games/mission/slider-row";
import { StageView } from "@/components/games/workshop/stage-view";
import type { Playable } from "@/components/games/workshop/use-stage";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import {
  KNOB_VALUES,
  type Settings,
  type TuneMission,
  type WorkshopMissionWords,
} from "@/content/workshop-schema";
import { curveLevel } from "@/lib/games/workshop/bots";
import { checkTune, rulesOf } from "@/lib/games/workshop/check";
import { parseSettings, workshopDraftKey } from "@/lib/games/workshop/draft";
import { hoodOfTune } from "@/lib/games/workshop/hood";
import { runsInWorker } from "@/lib/games/workshop/run";
import { tuneShow } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";

// The bars of the difficulty curve: how wide the gaps of each part are.
function Curve({ settings }: { settings: Settings }) {
  const t = useTranslations("Game.workshop");
  const gaps = [settings.gap1, settings.gap2, settings.gap3, settings.gap4].map((gap) => gap ?? 0);

  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox="0 0 160 44" aria-hidden="true" className="w-full max-w-sm">
        {gaps.map((gap, index) => (
          <rect
            key={index}
            x={index * 40 + 6}
            y={42 - gap * 13}
            width={28}
            height={gap * 13}
            rx={2}
            className="fill-island-game-dev"
          />
        ))}
        <line x1={0} x2={160} y1={42.5} y2={42.5} className="stroke-border" />
      </svg>
      <figcaption className="text-sm text-muted-foreground">{t("curve")}</figcaption>
    </figure>
  );
}

// A slider mission of World Workshop. Where a ghost plays, it plays anew at every move of a slider,
// so the arc of its jump follows the learner's hand; where bots play, the check sends them in. And
// the learner may run the level themselves.
export function TunePlay({
  mission,
  words,
  context,
}: {
  mission: TuneMission;
  words: WorkshopMissionWords;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.workshop");
  const intro = useTranslations("GameKit");
  const { knobValue } = useWorkshopWords();
  const key = workshopDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const settings = useMemo(() => parseSettings(mission, saved), [mission, saved]);
  const rules = useMemo(() => rulesOf(mission.rules, settings), [mission, settings]);
  const isReached = mission.goals.some(({ kind }) => kind === "reach");
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(
    mission,
    context,
    isReached ? mission.level : undefined,
  );
  const live = useMemo(
    () => (runsInWorker(mission) ? undefined : checkTune(mission, settings)),
    [mission, settings],
  );
  const result = checked ?? live;
  const { met, notes, problems } = judge(result);
  const show = useMemo(
    () => tuneShow(mission, settings, rules, result?.runs),
    [mission, settings, rules, result],
  );
  const playable = useMemo((): Playable | undefined => {
    if (mission.level.plate) return undefined;
    if (!mission.bots) return { level: mission.level, rules };

    return {
      level: curveLevel(settings, rules),
      rules,
      options: {
        lives: mission.lives,
        checkpoints: settings.checkpoints,
        enemySpeed: settings.enemySpeed,
      },
    };
  }, [mission, settings, rules]);
  const hood = hoodOfTune(mission, settings);

  const setKnob = (name: string, value: number) => {
    saveDraft(key, JSON.stringify({ ...settings, [name]: value }));
    forget();
  };
  const earth = settings.gravity === 9.8;
  const reached = met.length > 0 && met.every(Boolean);
  return (
    <MissionFrame
      moves={
        mission.id === "workshop-gravity"
          ? {
              title: intro(reached ? "ready" : earth ? "jump" : "gravity"),
              explanation: intro(earth ? "jumpInfo" : "gravityInfo"),
              done: reached ? 2 : earth ? 1 : 0,
              total: 2,
              recommended: 1,
              choices: reached
                ? []
                : !earth
                  ? [
                      {
                        icon: Moon,
                        label: intro("moon"),
                        detail: knobValue("gravity", 1.6),
                        selected: settings.gravity === 1.6,
                        act: () => {
                          setKnob("gravity", 1.6);
                        },
                      },
                      {
                        icon: Earth,
                        label: intro("earth"),
                        detail: knobValue("gravity", 9.8),
                        act: () => {
                          setKnob("gravity", 9.8);
                        },
                      },
                    ]
                  : [6, 7, 9].map((v, i) => ({
                      icon: [ArrowUpRight, MoveUpRight, ArrowUp][i],
                      label: intro(i === 0 ? "low" : i === 1 ? "middle" : "high"),
                      detail: knobValue("jump", v),
                      selected: settings.jump === v,
                      act: () => {
                        setKnob("jump", v);
                      },
                    })),
            }
          : undefined
      }
      game="workshop"
      words={words}
      isBoss={false}
      context={context}
      met={met}
      notes={notes}
      problems={checked ? problems : []}
      verdict={verdict}
      onCheck={() => void run({ kind: "tune", mission, draft: settings }, hood)}
      hood={<CodeHood code={hood} />}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={
            problems.length > 0
              ? problems.join(" ")
              : notes.filter((note) => note !== undefined).join(" ")
          }
          circle={circle}
          playable={playable}
        />
      }
    >
      <div className="flex flex-col gap-2">
        {mission.knobs.map((knob) => {
          const values = KNOB_VALUES[knob];
          const value = settings[knob] ?? values[0];

          return (
            <SliderRow
              key={knob}
              label={t(`knobs.${knob}`)}
              value={Math.max(0, values.indexOf(value))}
              text={knobValue(knob, value)}
              min={0}
              max={values.length - 1}
              step={1}
              onChange={(index) => {
                setKnob(knob, values[index] ?? value);
              }}
            />
          );
        })}
      </div>
      {mission.bots && <Curve settings={settings} />}
    </MissionFrame>
  );
}

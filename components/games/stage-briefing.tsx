import { Lamp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { RichText } from "@/components/lesson/rich-text";
import type { GameStageWords } from "@/content/game-schema";
import { BOSS_LEVEL } from "@/lib/game/ids";

// What a stage asks, before the learner acts: its goal, the mentor's short theory and what
// success is. The server draws it for the first stage; the host for the stage in play.
export function StageBriefing({
  words,
  stage,
  children,
}: {
  words: GameStageWords;
  stage: number;
  // What the host adds under the goal: the boss's clock switch.
  children?: ReactNode;
}) {
  const t = useTranslations("Game.host");
  const isBoss = stage === BOSS_LEVEL;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-muted-foreground">
          {isBoss ? t("bossLabel") : t("stage", { number: stage })}
        </p>
        <h2 id="stage-title" tabIndex={-1} className="text-xl">
          {words.title}
        </h2>
      </div>
      <RichText text={words.goal} />
      {children}
      <section aria-labelledby="mentor-title" className="flex flex-col gap-2">
        <h3 id="mentor-title" className="flex items-center gap-2 text-base">
          <span className="flex size-8 items-center justify-center rounded-full bg-warning/15 text-warning">
            <Lamp aria-hidden="true" className="size-4" />
          </span>
          {t("mentor")}
        </h3>
        <ol className="flex flex-col gap-2 rounded-2xl rounded-tl-none border bg-muted/50 p-4 text-sm leading-6">
          {words.beats.map((beat, index) => (
            <li key={index}>
              <RichText text={beat} />
            </li>
          ))}
        </ol>
      </section>
      <p className="text-sm text-muted-foreground">{t("success", { success: words.success })}</p>
    </div>
  );
}

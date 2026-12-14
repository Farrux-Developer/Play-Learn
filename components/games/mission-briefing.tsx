import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { cardVariants } from "@/components/card";
import type { StepWords } from "@/components/games/mission/use-steps";
import { RichLine, RichText } from "@/components/lesson/rich-text";
import { cn } from "@/lib/utils";

// The words of a mission that the briefing and the mentor show: every game's mission words have
// them.
export type BriefingWords = {
  readonly title: string;
  // One sentence: what to do.
  readonly goal: string;
  // The mentor's theory, in short beats.
  readonly beats: readonly string[];
  // What the learner has learnt by the win, in one sentence.
  readonly learned: string;
};

// What a mission asks, before the learner acts, in every game: where it stands ("Mission 3 ·
// Ruins"), its title and its goal. The theory is the mentor's, under the world. The title takes `titleId`, so that a game
// can move the focus to it when the learner picks another mission.
export function MissionBriefing({
  words,
  label,
  badge,
  titleId = "mission-title",
}: {
  words: BriefingWords;
  label: string;
  // A chip after the label for a kind of mission ("Bug inspector"), with an icon if the game has one.
  badge?: { text: string; icon?: LucideIcon };
  titleId?: string;
}) {
  const BadgeIcon = badge?.icon;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-label text-muted-foreground uppercase">
          <span className="tabular-nums">{label}</span>
          {badge !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-muted px-2 py-0.5 text-foreground">
              {BadgeIcon !== undefined && (
                <BadgeIcon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
              )}
              {badge.text}
            </span>
          )}
        </p>
        <h2 id={titleId} tabIndex={-1} className="text-xl">
          {words.title}
        </h2>
      </div>
      <RichText text={words.goal} />
    </div>
  );
}

// How a mission is played, in three steps of which the last is always "Check": the strip over the
// world and the work, in every game.
export function MissionSteps({ steps, className }: { steps: StepWords; className?: string }) {
  const t = useTranslations("GameKit");
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      data-testid="steps"
      className={cn(
        cardVariants({ padding: "none" }),
        "flex flex-col gap-x-6 gap-y-2 px-4 py-3 lg:flex-row",
        className,
      )}
    >
      <h2 id={titleId} className="shrink-0 text-sm leading-5 font-medium">
        {t("play")}
      </h2>
      <ol className="grid flex-1 gap-x-6 gap-y-2 text-sm leading-5 lg:grid-cols-[1.25fr_1.15fr_1fr]">
        {[steps.act, steps.watch, t("playCheck")].map((step, index) => (
          <li key={step} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-5 shrink-0 place-items-center rounded-sm bg-accent text-xs font-medium tabular-nums"
            >
              {index + 1}
            </span>
            <p className="min-w-0">
              <RichLine text={step} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

import { Lamp, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { RichLine, RichText } from "@/components/lesson/rich-text";

// The words of a mission that the briefing shows: every game's mission words have them.
export type BriefingWords = {
  readonly title: string;
  // One sentence: what to do.
  readonly goal: string;
  // The mentor's theory, in short beats.
  readonly beats: readonly string[];
  // The criterion of success, in words.
  readonly success: string;
};

// What a mission asks, before the learner acts, in every game: where it stands ("Mission 3 ·
// Ruins"), its title, its goal, the mentor's short theory and what success is. A server page may
// draw it for the first mission, and the game for the mission in play. The title takes `titleId`,
// so that a game can move the focus to it when the learner picks another mission.
export function MissionBriefing({
  words,
  label,
  badge,
  titleId = "mission-title",
  hasBeats = true,
}: {
  words: BriefingWords;
  label: string;
  // A chip after the label for a kind of mission ("Bug inspector"), with an icon if the game has one.
  badge?: { text: string; icon?: LucideIcon };
  titleId?: string;
  // Off where the mentor speaks beside the world (components/games/mission/mentor-talk.tsx).
  hasBeats?: boolean;
}) {
  const t = useTranslations("GameKit");
  const mentorId = useId();
  const BadgeIcon = badge?.icon;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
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
        <h2 id={titleId} tabIndex={-1} className="text-heading">
          {words.title}
        </h2>
      </div>
      <RichText text={words.goal} />
      {hasBeats && (
        <section aria-labelledby={mentorId} className="flex flex-col gap-2">
          <h3
            id={mentorId}
            className="flex items-center gap-2 text-label text-muted-foreground uppercase"
          >
            <Lamp aria-hidden="true" strokeWidth={1.5} className="size-4 text-wood" />
            {t("mentor")}
          </h3>
          <ol className="flex flex-col gap-2 border-l border-wood pl-4 text-sm leading-6">
            {words.beats.map((beat, index) => (
              <li key={index}>
                <RichText text={beat} />
              </li>
            ))}
          </ol>
        </section>
      )}
      <p className="text-sm leading-6 text-muted-foreground">
        <RichLine text={t("success", { success: words.success })} />
      </p>
    </div>
  );
}

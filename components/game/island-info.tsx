import { Clock, Crown, Gauge, Layers, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { ProgressBar } from "@/components/progress/progress-bar";
import { Skeleton } from "@/components/ui/skeleton";
import type { IslandSlug } from "@/lib/game/islands";
import { type IslandSummary, islandFacts } from "@/lib/game/carousel";
import { stageIdsOf } from "@/lib/game/stages";

const pill = "inline-flex items-center gap-1 rounded-sm border px-2.5 py-0.5 text-xs font-medium";

type IslandInfoProps = {
  slug: IslandSlug;
  name: string;
  boss: string;
  // What saved progress says: unknown until the browser has read it.
  summary: IslandSummary | undefined;
  lessons: { done: number; total: number } | undefined;
  isRecommended: boolean;
  // The name of the island whose boss opens this one, when islands are locked.
  lockedByName: string | undefined;
};

// What the learner gets on the island in the carousel's centre: what it teaches, how long and how
// hard it is, and how far they are. Under the carousel, so that every word of it is plain text.
export function IslandInfo({
  slug,
  name,
  boss,
  summary,
  lessons,
  isRecommended,
  lockedByName,
}: IslandInfoProps) {
  const t = useTranslations("Game.carousel");
  const tl = useTranslations("Game.lobby");
  const facts = islandFacts[slug];
  // Web's game counts missions.
  const isCity = slug === "web";
  const total = stageIdsOf(slug).length;

  return (
    <div data-testid="island-info" data-island={slug} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-xl">{name}</h3>
        {isRecommended && <span className={`${pill} border-primary`}>{t("recommended")}</span>}
        {summary?.isBeaten && (
          <span className={pill}>
            <Crown aria-hidden="true" className="size-3.5 text-warning" />
            {t("beaten")}
          </span>
        )}
      </div>
      <p className="text-sm">
        <span className="font-medium">{t("learnLabel")}</span> {t(`learn.${slug}`)}
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <Gauge aria-hidden="true" className="size-4" />
          {t("difficulty", { level: t(`level.${facts.difficulty}`) })}
        </li>
        <li className="flex items-center gap-1.5">
          <Layers aria-hidden="true" className="size-4" />
          {isCity ? t("missions", { count: total }) : t("stages", { count: total })}
        </li>
        <li className="flex items-center gap-1.5">
          <Clock aria-hidden="true" className="size-4" />
          {t("time", { minutes: facts.minutes })}
        </li>
      </ul>
      <p className="text-sm text-muted-foreground">{tl("boss", { boss })}</p>
      {summary ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            {isCity
              ? t("missionsProgress", { won: summary.stagesWon, total: summary.total })
              : t("progress", { won: summary.stagesWon, total: summary.total })}
          </p>
          <ProgressBar value={summary.stagesWon} max={summary.total} label={t("progressLabel")} />
          {lessons && lessons.total > 0 && (
            <p className="text-xs text-muted-foreground">
              {t("lessons", { done: lessons.done, total: lessons.total })}
            </p>
          )}
        </div>
      ) : (
        // The progress is the browser's own: it keeps its place until it has been read.
        <Skeleton aria-hidden="true" className="h-14 rounded-sm" />
      )}
      {lockedByName !== undefined && (
        <p className="flex items-center gap-2 text-sm font-medium">
          <Lock aria-hidden="true" className="size-4 shrink-0" />
          {t("lockedBy", { island: lockedByName })}
        </p>
      )}
    </div>
  );
}

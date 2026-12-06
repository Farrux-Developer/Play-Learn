"use client";

import { BookCheck, Flame, Star, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cardVariants } from "@/components/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerStats } from "@/hooks/use-learner";
import { cn } from "@/lib/utils";

type FigureProps = {
  icon: ReactNode;
  // The tile behind the icon: a direction's gradient.
  tile: string;
  label: string;
  // Undefined until saved progress has been read.
  value: string | undefined;
};

function Figure({ icon, tile, label, value }: FigureProps) {
  return (
    // A list item of the figures holds only its term and its value, so the tile sits inside the
    // term, placed in the padding on the left.
    <div className="relative flex min-h-16 flex-col justify-center rounded-lg border bg-background/60 py-3 pr-3 pl-16">
      <dt className="text-sm font-medium text-muted-foreground">
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg bg-linear-to-br text-white",
            tile,
          )}
        >
          {icon}
        </span>
        {label}
      </dt>
      <dd className="font-heading text-xl font-bold tabular-nums">
        {value ?? <Skeleton className="h-7 w-14" />}
      </dd>
    </div>
  );
}

// Level, XP, streak and finished lessons, the bar toward the next level, and the last week.
export function ProgressSummary() {
  const t = useTranslations("Progress");
  const stats = useLearnerStats();
  // A placeholder until saved progress is read, so nothing jumps from zero.
  const show = (value: (known: NonNullable<typeof stats>) => string) =>
    stats ? value(stats) : undefined;
  const streakAtRisk = stats !== undefined && stats.streak.current > 0 && !stats.streak.activeToday;
  const share = stats ? stats.intoLevel / stats.levelSize : 0;

  return (
    <section
      aria-labelledby="progress-title"
      className={cn(cardVariants({ surface: "glass" }), "flex flex-col gap-5")}
    >
      <h2 id="progress-title" className="text-subhead">
        {t("title")}
      </h2>
      {/* Four in a row only where the card has room for them: beside the profile on the home
          page it has not, and the labels would spill out of their boxes. */}
      <div className="@container">
        <dl className="grid grid-cols-1 gap-3 @xs:grid-cols-2 @3xl:grid-cols-4">
          <Figure
            icon={<Star className="size-5" />}
            tile="from-game-from to-game-to"
            label={t("levelLabel")}
            value={show((known) => String(known.level))}
          />
          <Figure
            icon={<Zap className="size-5" />}
            tile="from-web-from to-web-to"
            label={t("xpLabel")}
            value={show((known) => t("xp", { xp: known.xp }))}
          />
          <Figure
            icon={<Flame className="size-5" />}
            tile="from-game-to to-ai-to"
            label={t("streakLabel")}
            value={show((known) => t("days", { count: known.streak.current }))}
          />
          <Figure
            icon={<BookCheck className="size-5" />}
            tile="from-backend-from to-backend-to"
            label={t("lessonsLabel")}
            value={show((known) => String(known.completedLessons))}
          />
        </dl>
      </div>
      <div className="flex flex-col gap-2">
        {/* The XP bar: a gradient that grows from where it was, with a light running along it. */}
        <div
          role="progressbar"
          aria-label={t("towardsNext")}
          aria-valuemin={0}
          aria-valuemax={stats?.levelSize ?? 100}
          aria-valuenow={stats?.intoLevel ?? 0}
          className="h-3 overflow-hidden rounded-full bg-muted"
        >
          <div
            data-testid="xp-fill"
            className="xp-fill relative h-full overflow-hidden rounded-full"
            style={{ width: `${String(share * 100)}%` }}
          />
        </div>
        <p className="min-h-6 text-muted-foreground">
          {stats &&
            [
              t("toNext", { level: stats.level + 1, xp: stats.toNext }),
              stats.streak.longest > 0 && t("bestStreak", { count: stats.streak.longest }),
              streakAtRisk && t("streakAtRisk"),
            ]
              .filter((sentence) => sentence !== false)
              .join(" ")}
        </p>
      </div>
      {/* The last seven days, today last: a lit square for each day with progress. */}
      <div className="flex flex-col gap-2">
        <h3 className="font-sans text-base font-semibold">{t("week")}</h3>
        <ol className="grid grid-cols-7 gap-2">
          {(stats?.week ?? Array.from({ length: 7 }, () => undefined)).map((entry, index) => (
            <li
              key={entry?.day ?? index}
              className={cn(
                "flex h-10 items-center justify-center rounded-lg border text-sm font-semibold tabular-nums",
                entry?.active
                  ? "border-transparent bg-game text-game-foreground"
                  : "bg-background/60 text-muted-foreground",
              )}
            >
              {entry ? (
                <>
                  <span aria-hidden="true">{Number(entry.day.slice(8))}</span>
                  <span className="sr-only">
                    {t(entry.active ? "dayActive" : "dayIdle", { day: entry.day })}
                  </span>
                </>
              ) : (
                <Skeleton className="h-4 w-4" />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

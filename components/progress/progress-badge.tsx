"use client";

import { Flame, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatedNumber } from "@/components/fx/animated-number";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { useLearnerStats } from "@/hooks/use-learner";

// Level, XP and streak in the page header.
export function ProgressBadge() {
  const t = useTranslations("Progress");
  const stats = useLearnerStats();
  // Saved progress is read after the first render. Its place is kept until then.
  if (!stats) return <Skeleton className="h-5 w-32" />;

  return (
    <Tooltip content={t("badgeHint")} align="start">
      <p
        // Focusable, so that the tooltip is reached from the keyboard too.
        tabIndex={0}
        className="group flex min-h-5 items-center gap-3 rounded-full text-sm font-medium whitespace-nowrap tabular-nums"
      >
        <span className="flex items-center gap-1">
          <Star aria-hidden="true" className="icon-pop size-4 text-warning" />
          {/* The whole word for a screen reader, its short form for the eye. */}
          <span className="sr-only">{t("level", { level: stats.level })}</span>
          <span aria-hidden="true">{t("levelShort", { level: stats.level })}</span>
        </span>
        <AnimatedNumber value={stats.xp} format={(xp) => t("xp", { xp })} />
        <span className="flex items-center gap-1">
          <Flame aria-hidden="true" className="icon-wiggle size-4 text-warning" />
          <span className="sr-only">{t("streak", { count: stats.streak.current })}</span>
          <span aria-hidden="true">{stats.streak.current}</span>
        </span>
      </p>
    </Tooltip>
  );
}

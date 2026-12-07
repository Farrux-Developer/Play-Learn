"use client";

import { Flame, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { useLearnerStats } from "@/hooks/use-learner";

type WorldHudProps = {
  step: number;
  total: number;
  // The price of the next hint, when that hint is the last one and costs XP.
  hintCost?: number;
};

// The game's figures over the scene: level, XP and streak, as in the header, and where in the
// level the learner is. Before saved progress is read, the figures keep their place.
export function WorldHud({ step, total, hintCost }: WorldHudProps) {
  const t = useTranslations("World");
  const tProgress = useTranslations("Progress");
  const tHints = useTranslations("Hints");
  const stats = useLearnerStats();

  return (
    <div
      role="status"
      aria-label={t("player.hud")}
      className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-full border bg-background px-4 py-1.5 text-sm font-medium tabular-nums shadow-soft"
    >
      {stats ? (
        <>
          <span className="flex items-center gap-1">
            <Star aria-hidden="true" className="size-4 text-warning" />
            {tProgress("level", { level: stats.level })}
          </span>
          <span>{tProgress("xp", { xp: stats.xp })}</span>
          <span className="flex items-center gap-1">
            <Flame aria-hidden="true" className="size-4 text-warning" />
            <span className="sr-only">{tProgress("streak", { count: stats.streak.current })}</span>
            <span aria-hidden="true">{stats.streak.current}</span>
          </span>
        </>
      ) : (
        <Skeleton className="h-5 w-40" />
      )}
      <span>{t("player.step", { step, total })}</span>
      {hintCost !== undefined && (
        <span className="text-warning">{tHints("last", { penalty: hintCost })}</span>
      )}
    </div>
  );
}

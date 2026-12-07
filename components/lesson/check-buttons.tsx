"use client";

import { Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CheckButtonsProps = {
  isChecking: boolean;
  onCheck: () => void;
  onReset: () => void;
};

export function CheckButtons({ isChecking, onCheck, onReset }: CheckButtonsProps) {
  const t = useTranslations("Lesson.check");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* While the check runs, a soft light sweeps across the button: no spinner. */}
      <Button
        type="button"
        size="touch"
        disabled={isChecking}
        aria-busy={isChecking}
        className={cn(
          "group relative overflow-hidden",
          isChecking &&
            "shimmer after:absolute after:inset-0 after:-translate-x-full after:bg-linear-to-r after:from-transparent after:via-primary-foreground/25 after:to-transparent",
        )}
        onClick={onCheck}
      >
        <Play aria-hidden="true" className="icon-pop" />
        {isChecking ? t("running") : t("run")}
      </Button>
      <Button type="button" variant="ghost" size="touch" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        {t("reset")}
      </Button>
    </div>
  );
}

"use client";

import { Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type CheckButtonsProps = {
  isChecking: boolean;
  onCheck: () => void;
  onReset: () => void;
};

export function CheckButtons({ isChecking, onCheck, onReset }: CheckButtonsProps) {
  const t = useTranslations("Lesson.check");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* While the check runs, the key says so and waits, pressed out of use: no spinner, and no
          light over its face, whose ::before and ::after are the base and the keyline. */}
      <Button
        type="button"
        size="touch"
        disabled={isChecking}
        aria-busy={isChecking}
        onClick={onCheck}
      >
        <Play aria-hidden="true" />
        {isChecking ? t("running") : t("run")}
      </Button>
      <Button type="button" variant="ghost" size="touch" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        {t("reset")}
      </Button>
    </div>
  );
}

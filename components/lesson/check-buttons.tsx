"use client";

import { LoaderCircle, Play, RotateCcw } from "lucide-react";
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
      <Button type="button" size="touch" disabled={isChecking} onClick={onCheck}>
        {isChecking ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Play aria-hidden="true" />
        )}
        {isChecking ? t("running") : t("run")}
      </Button>
      <Button type="button" variant="ghost" size="touch" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        {t("reset")}
      </Button>
    </div>
  );
}

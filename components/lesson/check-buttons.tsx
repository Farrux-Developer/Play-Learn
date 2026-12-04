"use client";

import { LoaderCircle, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type CheckButtonsProps = {
  isChecking: boolean;
  onCheck: () => void;
  onReset: () => void;
};

export function CheckButtons({ isChecking, onCheck, onReset }: CheckButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" className="min-h-11 px-5" disabled={isChecking} onClick={onCheck}>
        {isChecking ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Play aria-hidden="true" />
        )}
        {isChecking ? "Проверяю…" : "Проверить"}
      </Button>
      <Button type="button" variant="ghost" className="min-h-11 px-4" onClick={onReset}>
        <RotateCcw aria-hidden="true" />
        Начать заново
      </Button>
    </div>
  );
}

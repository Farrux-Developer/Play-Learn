"use client";

import { ArrowRight, Lamp, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { Beat } from "@/content/world-schema";
import { useWorldStore } from "@/store/world-store";

type MentorPanelProps = {
  beat: Beat;
  // The beat's place among the mentor's, from 1.
  number: number;
  total: number;
};

const place = (value: number) => String(value).padStart(2, "0");

// The mentor's short theory, one beat at a time: the lantern robot's gilt lamp in a neutral tile,
// and the beat on a muted inset with its place, "02 / 04", as a label. A `try` beat has a button
// that shows its idea in the scene. "Skip to the task" is always there for a learner who knows
// this already.
export function MentorPanel({ beat, number, total }: MentorPanelProps) {
  const t = useTranslations("World");
  const nextStep = useWorldStore((state) => state.nextStep);
  const skipToChallenges = useWorldStore((state) => state.skipToChallenges);
  const showScene = useWorldStore((state) => state.showScene);
  const isLast = number === total;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 text-heading">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-tile border bg-background text-gilt">
          <Lamp aria-hidden="true" className="size-5" />
        </span>
        {t("mentor")}
      </h2>
      {/* A new beat takes focus as it replaces the last one (level-player.tsx), so a screen
          reader reads it. */}
      <div
        data-panel-start
        tabIndex={-1}
        className="appear flex flex-col gap-3 rounded-tile border bg-muted p-4 outline-none sm:p-5"
      >
        <p aria-hidden="true" className="text-label text-muted-foreground tabular-nums">
          {place(number)} / {place(total)}
        </p>
        <RichText text={beat.text} />
        {beat.type === "try" && (
          <Button
            type="button"
            variant="outline"
            size="touch"
            className="w-fit font-mono"
            onClick={() => {
              showScene(beat.scene);
            }}
          >
            <Play aria-hidden="true" />
            {beat.button}
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="touch" onClick={nextStep}>
          {isLast ? t("player.toChallenge") : t("player.next")}
          <ArrowRight aria-hidden="true" />
        </Button>
        {!isLast && (
          <Button type="button" variant="ghost" size="touch" onClick={skipToChallenges}>
            {t("player.skip")}
          </Button>
        )}
      </div>
    </div>
  );
}

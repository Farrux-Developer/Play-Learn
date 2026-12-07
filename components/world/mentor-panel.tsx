"use client";

import { ArrowRight, Lamp, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { Beat } from "@/content/world-schema";
import { useWorldStore } from "@/store/world-store";

// The mentor's short theory, one beat at a time. A `try` beat has a button that shows its idea
// in the scene. "Skip to the task" is always there for a learner who knows this already.
export function MentorPanel({ beat, isLast }: { beat: Beat; isLast: boolean }) {
  const t = useTranslations("World");
  const nextStep = useWorldStore((state) => state.nextStep);
  const skipToChallenges = useWorldStore((state) => state.skipToChallenges);
  const showScene = useWorldStore((state) => state.showScene);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="flex items-center gap-3 text-xl">
        <span className="flex size-10 items-center justify-center rounded-full bg-warning/15 text-warning">
          <Lamp aria-hidden="true" className="size-5" />
        </span>
        {t("mentor")}
      </h2>
      {/* A new beat takes focus as it replaces the last one (level-player.tsx), so a screen
          reader reads it. */}
      <div
        data-panel-start
        tabIndex={-1}
        className="pop-in flex flex-col gap-3 rounded-2xl rounded-tl-none border bg-muted/50 p-4 outline-none sm:p-5"
      >
        <RichText text={beat.text} />
        {beat.type === "try" && (
          <Button
            type="button"
            variant="secondary"
            size="touch"
            className="w-fit font-mono"
            onClick={() => {
              showScene(beat.scene);
            }}
          >
            <Sparkles aria-hidden="true" />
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

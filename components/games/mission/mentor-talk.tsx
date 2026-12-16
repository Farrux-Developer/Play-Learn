"use client";

import { ChevronLeft, ChevronRight, Lamp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { cardVariants } from "@/components/card";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The mentor's theory, said one beat at a time under the world, so that the learner starts playing
// and reads on when they want to. Every beat is in the page's list of missions for a reader
// without JavaScript, and the steps are plain buttons.
export function MentorTalk({ beats }: { beats: readonly string[] }) {
  const t = useTranslations("GameKit");
  const [index, setIndex] = useState(0);
  const last = beats.length - 1;

  return (
    <section
      aria-label={t("mentor")}
      data-testid="mentor-talk"
      className={cn(cardVariants({ padding: "compact" }), "flex items-start gap-3")}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-sm bg-muted">
        <Lamp aria-hidden="true" strokeWidth={1.5} className="size-6 text-wood" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="min-h-24 text-sm leading-6" aria-live="polite">
          <RichText text={beats[index]} />
        </div>
        {last > 0 && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-touch"
              aria-label={t("beatBack")}
              disabled={index === 0}
              onClick={() => {
                setIndex(index - 1);
              }}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="touch"
              disabled={index === last}
              onClick={() => {
                setIndex(index + 1);
              }}
            >
              {t("beatNext")}
              <ChevronRight aria-hidden="true" />
            </Button>
            <span className="ml-auto text-sm text-muted-foreground tabular-nums">
              {t("beat", { number: index + 1, total: beats.length })}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

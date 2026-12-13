"use client";

import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { cn } from "@/lib/utils";

type WorldHudProps = {
  // The step in play, from 1.
  step: number;
  total: number;
  // How many of the steps are the mentor's beats; the challenges follow them.
  beats: number;
};

// "03": a step's place, as the HUD writes it.
const place = (value: number) => String(value).padStart(2, "0");

// The figure over the scene: an opaque tile with the world's band (axe cannot judge text on a
// translucent one over a canvas), the step as "02 / 06" in tabular figures, and the level's steps
// as a row of tiles: a slim one for each of the mentor's beats, a square for each challenge, laid
// in the direction's colour once passed, the one in play edged in gilt. The sentence a screen
// reader hears is the step in words; the figures and the row are its picture.
export function WorldHud({ step, total, beats }: WorldHudProps) {
  const t = useTranslations("World");

  return (
    <div
      role="status"
      aria-label={t("player.hud")}
      className={cn(
        cardVariants({ surface: "band", padding: "none" }),
        "flex w-fit max-w-full items-center gap-4 px-3 pt-3 pb-2 sm:px-4",
      )}
    >
      <span className="sr-only">{t("player.step", { step, total })}</span>
      <span aria-hidden="true" className="font-heading text-base tabular-nums">
        {place(step)}
        <span className="text-muted-foreground"> / {place(total)}</span>
      </span>
      <span aria-hidden="true" className="flex flex-wrap items-center gap-1">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            data-step={index < step - 1 ? "passed" : index === step - 1 ? "current" : "ahead"}
            className={cn(
              "border",
              index < beats ? "h-3 w-1.5" : "size-3",
              // A little more room where the beats end and the challenges begin.
              index === beats && index > 0 && "ml-1.5",
              index < step - 1 && "border-dir bg-dir",
              index === step - 1 && "border-gilt",
              index > step - 1 && "border-muted-foreground/50",
            )}
          />
        ))}
      </span>
    </div>
  );
}

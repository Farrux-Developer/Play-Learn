"use client";

import { Check, Crown } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { ProgressBar } from "@/components/progress/progress-bar";
import { type CityMission, type CityWords, cityWorlds } from "@/content/city-schema";
import { cn } from "@/lib/utils";

type CityHudProps = {
  guided: boolean;
  onGuide: (guided: boolean) => void;
  missions: readonly CityMission[];
  words: CityWords;
  current: number;
  isDone: (id: string) => boolean;
  onPick: (index: number) => void;
};

// Coder City's bar: the worlds with a chip per mission, and how many are done. Opaque, like every
// game's HUD.
export function CityHud({
  guided,
  onGuide,
  missions,
  words,
  current,
  isDone,
  onPick,
}: CityHudProps) {
  const t = useTranslations("Game.city");
  const done = missions.filter((mission) => isDone(mission.id)).length;

  return (
    <div
      data-testid="city-hud"
      className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-3")}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <nav aria-label={t("hudLabel")}>
          <ol className="flex flex-wrap gap-x-5 gap-y-2">
            {cityWorlds.map((world) => (
              <li key={world} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {t(`worlds.${world}`)}
                </span>
                <ol className="flex flex-wrap gap-1.5">
                  {missions.map((mission, index) => {
                    if (mission.world !== world) return null;
                    const isCurrent = index === current;
                    const isMissionDone = isDone(mission.id);
                    return (
                      <li key={mission.id}>
                        <button
                          type="button"
                          aria-current={isCurrent ? "step" : undefined}
                          data-done={isMissionDone}
                          onClick={() => {
                            onPick(index);
                          }}
                          className={cn(
                            "relative inline-flex size-11 items-center justify-center rounded-tile border text-sm font-medium transition-colors motion-reduce:transition-none",
                            isCurrent ? "border-primary bg-primary/15" : "hover:bg-muted",
                            isMissionDone && !isCurrent && "border-success/60",
                          )}
                        >
                          {mission.world === "boss" ? (
                            <Crown aria-hidden="true" className="size-4 text-warning" />
                          ) : (
                            <span aria-hidden="true">{index + 1}</span>
                          )}
                          <span className="sr-only">
                            {t("missionChip", {
                              number: index + 1,
                              title: words[mission.id].title,
                            })}
                          </span>
                          {isMissionDone && <span className="sr-only">{t("chipDone")}</span>}
                          {isMissionDone && (
                            <Check
                              aria-hidden="true"
                              className="absolute -top-1 -right-1 size-4 rounded-sm bg-success p-0.5 text-background"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </li>
            ))}
          </ol>
        </nav>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={guided}
            onChange={(event) => {
              onGuide(event.target.checked);
            }}
            className="size-5 accent-current"
          />
          {t("guided")}
        </label>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground" data-testid="city-progress">
          {t("progress", { done, total: missions.length })}
        </p>
        <ProgressBar value={done} max={missions.length} label={t("progressLabel")} />
      </div>
    </div>
  );
}

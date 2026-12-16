"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { BoardTable } from "@/components/leaders/board-table";
import { useBoard } from "@/components/leaders/use-board";
import { useResult } from "@/components/leaders/use-result";
import { Button } from "@/components/ui/button";
import type { IslandSlug } from "@/lib/game/islands";
import { cn } from "@/lib/utils";

// The boards of all four games in the hall, one at a time.
export function HallLeaders({ games }: { games: readonly { slug: IslandSlug; name: string }[] }) {
  const t = useTranslations("Leaders");
  const ref = useRef<HTMLElement>(null);
  const [game, setGame] = useState<IslandSlug>("web");
  const { state, retry } = useBoard(game, ref);
  const { mine, total } = useResult(game);

  return (
    <section ref={ref} aria-labelledby="leaders" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 id="leaders" className="text-heading">
          {t("hallTitle")}
        </h2>
        <p className="leading-7 text-muted-foreground">{t("lead")}</p>
      </div>
      <div role="group" aria-label={t("choose")} className="flex flex-wrap gap-2">
        {games.map(({ slug, name }) => (
          <Button
            key={slug}
            type="button"
            variant={slug === game ? "default" : "outline"}
            size="touch"
            aria-pressed={slug === game}
            onClick={() => {
              setGame(slug);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className={cn(cardVariants())}>
        <BoardTable
          state={state}
          mine={mine}
          total={total}
          caption={games.find(({ slug }) => slug === game)?.name ?? ""}
          onRetry={() => void retry()}
        />
      </div>
    </section>
  );
}

import { CheckCircle2, Lightbulb, PencilLine, Plus, Target } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import type { GameIsland } from "@/lib/games/islands";
import { cn } from "@/lib/utils";

const steps = [
  { key: "step1", Icon: Target },
  { key: "step2", Icon: PencilLine },
  { key: "step3", Icon: CheckCircle2 },
  { key: "step4", Icon: Lightbulb },
] as const;

// What a newcomer needs before the first move: the game in four plain steps, and the one word it
// rests on explained. Server-rendered, so it reads without scripts; open at first, and a learner
// who knows the way folds it away.
export async function HowToPlay({ island }: { island: GameIsland }) {
  const t = await getTranslations("Game.howTo");

  return (
    <details
      open
      className={cn(cardVariants({ surface: "band", padding: "none" }), "group how-to-play")}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 p-5 sm:px-6">
        <span className="flex flex-col gap-1">
          <span className="text-heading">{t("title")}</span>
          <span className="text-sm text-muted-foreground">{t("lead")}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full border group-open:rotate-45 motion-safe:transition-transform"
        >
          <Plus className="size-4" />
        </span>
      </summary>
      <div className="flex flex-col gap-5 px-5 pb-6 sm:px-6">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ key, Icon }, index) => (
            <li key={key} className="how-step flex gap-3 rounded-sm border bg-background/40 p-4">
              <span
                aria-hidden="true"
                className="bg-realm-key-soft grid size-9 shrink-0 place-items-center rounded-full text-wood"
              >
                <Icon className="size-5" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-label text-muted-foreground tabular-nums">{index + 1}</span>
                <span className="text-sm leading-6">{t(`${island}.${key}`)}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="flex flex-col gap-1 rounded-sm border border-dashed p-4 text-sm leading-6 sm:flex-row sm:gap-2">
          <span className="font-semibold">{t("term")}</span>
          <span className="text-muted-foreground">{t(`${island}.term`)}</span>
        </p>
      </div>
    </details>
  );
}

import { Sparkles, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Choice = {
  label: string;
  detail?: string;
  icon: LucideIcon;
  act: () => void;
  selected?: boolean;
};
export type Moves = {
  title: string;
  explanation: string;
  done: number;
  total: number;
  choices: Choice[];
  recommended: number;
  preview?: ReactNode;
};

export function FirstMoves({ moves, disabled }: { moves: Moves; disabled: boolean }) {
  const t = useTranslations("GameKit");
  const { title, explanation, done, total, choices, preview } = moves;
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="first-moves">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Sparkles className="size-4 text-wood" aria-hidden />
        {t("start")}
        <div className="flex flex-1 gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-2 min-w-0 flex-1 rounded-full",
                i < done ? "bg-success" : "bg-foreground/15",
              )}
            />
          ))}
        </div>
        <span className="tabular-nums">
          {done} / {total}
        </span>
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="flex items-center gap-3">
        {preview}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-lg leading-snug font-semibold">
            {done === total ? t("ready") : title}
          </p>
          {done !== total && (
            <p className="text-sm leading-5 text-muted-foreground">{explanation}</p>
          )}
        </div>
      </div>
      {choices.length > 0 && (
        <div className="grid auto-cols-fr grid-flow-col gap-2">
          {choices.map(({ label, detail, icon: Icon, act, selected }, i) => (
            <button
              type="button"
              key={i}
              disabled={disabled}
              onClick={(event) => {
                const parent = event.currentTarget.closest("section");
                const keyboard = event.detail === 0;
                act();
                if (keyboard)
                  requestAnimationFrame(() => {
                    if (!parent?.isConnected || parent.contains(document.activeElement)) return;
                    parent.querySelector<HTMLElement>("[data-move], [data-check]")?.focus();
                  });
              }}
              data-move={i}
              aria-pressed={selected}
              className={cn(
                "group flex min-h-20 min-w-0 flex-col items-center justify-center gap-1 rounded-sm border border-wood/55 bg-background p-2 text-center text-sm leading-tight font-medium wrap-anywhere shadow-glass hover:border-wood hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-60 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0",
                selected && "border-wood bg-accent",
              )}
            >
              <Icon aria-hidden className="size-6 text-wood" />
              <span>{label}</span>
              {detail && <code className="text-xs text-muted-foreground">{detail}</code>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

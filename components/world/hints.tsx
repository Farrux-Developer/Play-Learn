"use client";

import { Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import type { Challenge } from "@/content/world-schema";
import { HINT_PENALTY } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";
import { useWorldStore } from "@/store/world-store";

// Whether the last hint of a challenge is free: on a level already won, replaying to revise is
// never punished, and a hint paid for once is not paid for again.
export function useLastHintIsFree(levelId: string, challengeId: string): boolean {
  return useProgressStore(
    (state) =>
      Object.hasOwn(state.completedWorldLevels, levelId) ||
      Object.hasOwn(state.openedHints, challengeId),
  );
}

function ConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  const t = useTranslations("World.hints");
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="last-hint-title"
      aria-describedby="last-hint-text"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className={cn(
        cardVariants(),
        "m-auto flex w-[min(30rem,calc(100vw-2rem))] flex-col gap-4 backdrop:bg-black/70",
      )}
    >
      <h2 id="last-hint-title" className="text-xl">
        {t("confirmTitle")}
      </h2>
      <p id="last-hint-text" className="leading-7 text-muted-foreground">
        {t("confirmText", { penalty: HINT_PENALTY })}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="touch" onClick={onConfirm}>
          {t("confirm", { penalty: HINT_PENALTY })}
        </Button>
        <Button autoFocus variant="outline" size="touch" onClick={onCancel}>
          {t("cancel")}
        </Button>
      </div>
    </dialog>
  );
}

// The three Socratic hints of a challenge, opened in order. The first two are free; the third
// costs XP unless the level is won, and asks first.
export function Hints({ levelId, challenge }: { levelId: string; challenge: Challenge }) {
  const t = useTranslations("World.hints");
  const open = useWorldStore((state) => state.hintsOpen[challenge.id] ?? 0);
  const openHint = useWorldStore((state) => state.openHint);
  const openLastHint = useProgressStore((state) => state.openLastHint);
  const isFree = useLastHintIsFree(levelId, challenge.id);
  const [isConfirming, setConfirming] = useState(false);
  const newest = useRef<HTMLLIElement>(null);
  // The new hint takes focus: a screen reader reads it, and focus does not vanish with the
  // button, which goes away after the last hint.
  const hasNewHint = useRef(false);

  useEffect(() => {
    if (!hasNewHint.current) return;
    hasNewHint.current = false;
    newest.current?.focus();
  }, [open]);

  const reveal = () => {
    hasNewHint.current = true;
    openHint(challenge.id);
  };

  let label = t("open", { number: open + 1 });
  if (open === 2) label = isFree ? t("lastFree") : t("last", { penalty: HINT_PENALTY });

  return (
    <div className="flex flex-col items-start gap-3">
      {open > 0 && (
        <ol className="flex w-full flex-col gap-2">
          {challenge.hints.slice(0, open).map((hint, index) => (
            <li
              key={index}
              ref={index === open - 1 ? newest : undefined}
              tabIndex={-1}
              className="rounded-lg border border-warning/40 bg-warning/10 p-3"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {t("label", { number: index + 1 })}
              </p>
              <RichText text={hint} />
            </li>
          ))}
        </ol>
      )}
      {open < 3 && (
        <Button
          type="button"
          variant="outline"
          size="touch"
          onClick={() => {
            if (open < 2 || isFree) reveal();
            else setConfirming(true);
          }}
        >
          <Lightbulb aria-hidden="true" />
          {label}
        </Button>
      )}
      {isConfirming && (
        <ConfirmDialog
          onCancel={() => {
            setConfirming(false);
          }}
          onConfirm={() => {
            setConfirming(false);
            openLastHint(levelId, challenge.id);
            reveal();
          }}
        />
      )}
    </div>
  );
}

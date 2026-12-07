"use client";

import { Lightbulb } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { RichText } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function ConfirmDialog({
  price,
  onConfirm,
  onCancel,
}: {
  price: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("Hints");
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
        {t("confirmText", { penalty: price })}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="touch" onClick={onConfirm}>
          {t("confirm", { penalty: price })}
        </Button>
        <Button autoFocus variant="outline" size="touch" onClick={onCancel}>
          {t("cancel")}
        </Button>
      </div>
    </dialog>
  );
}

type HintLadderProps = {
  // The three Socratic hints, questions with the `backticks` convention of task prompts.
  hints: readonly string[];
  // How many are open.
  open: number;
  // What the last hint costs now: 0 when it is free (already paid, or the level or stage won).
  price: number;
  onOpen: () => void;
  // Called once the learner agrees to pay, before the last hint opens.
  onPay: () => void;
};

// The hints of a challenge, opened in order. The first two are free; the last costs XP unless
// `price` is 0, and asks first. Shared by the worlds' levels and the games' stages, which keep
// what is open and what is paid for themselves.
export function HintLadder({ hints, open, price, onOpen, onPay }: HintLadderProps) {
  const t = useTranslations("Hints");
  const [isConfirming, setConfirming] = useState(false);
  const newest = useRef<HTMLLIElement>(null);
  // The new hint takes focus: a screen reader reads it, and focus does not vanish with the
  // button, which goes away after the last hint.
  const hasNewHint = useRef(false);
  const last = hints.length - 1;

  useEffect(() => {
    if (!hasNewHint.current) return;
    hasNewHint.current = false;
    newest.current?.focus();
  }, [open]);

  const reveal = () => {
    hasNewHint.current = true;
    onOpen();
  };

  let label = t("open", { number: open + 1 });
  if (open === last) label = price === 0 ? t("lastFree") : t("last", { penalty: price });

  return (
    <div className="flex flex-col items-start gap-3">
      {open > 0 && (
        <ol className="flex w-full flex-col gap-2">
          {hints.slice(0, open).map((hint, index) => (
            <li
              key={index}
              ref={index === open - 1 ? newest : undefined}
              tabIndex={-1}
              className="rounded-2xl border border-warning/40 bg-warning/10 p-4"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {t("label", { number: index + 1 })}
              </p>
              <RichText text={hint} />
            </li>
          ))}
        </ol>
      )}
      {open <= last && (
        <Button
          type="button"
          variant="outline"
          size="touch"
          onClick={() => {
            if (open < last || price === 0) reveal();
            else setConfirming(true);
          }}
        >
          <Lightbulb aria-hidden="true" />
          {label}
        </Button>
      )}
      {isConfirming && (
        <ConfirmDialog
          price={price}
          onCancel={() => {
            setConfirming(false);
          }}
          onConfirm={() => {
            setConfirming(false);
            onPay();
            reveal();
          }}
        />
      )}
    </div>
  );
}

"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import type { SchemeChallenge } from "@/content/island-schema";
import { schemeParts, slotsRight } from "@/lib/game/challenges";
import { cn } from "@/lib/utils";

// A diagram of slots joined by arrows, filled from a tray of parts. A part goes into the first
// empty slot; a filled slot, pressed, gives its part back. Buttons all, so the pointer, a finger
// and the keyboard work the same way.
export function SchemeBoard({
  challenge,
  isLocked,
  onCheck,
}: {
  challenge: SchemeChallenge;
  isLocked: boolean;
  onCheck: (isRight: boolean, hint: string) => void;
}) {
  const t = useTranslations("Game.challenge");
  const [filled, setFilled] = useState<(string | null)[]>(() => challenge.slots.map(() => null));
  const [status, setStatus] = useState("");
  const parts = schemeParts(challenge);
  const tray = parts.filter((part) => !filled.includes(part));
  const isFull = filled.every((part) => part !== null);
  const total = challenge.slots.length;

  const place = (part: string) => {
    const index = filled.indexOf(null);
    if (index < 0) return;
    setFilled(filled.map((current, at) => (at === index ? part : current)));
    setStatus(t("scheme.placed", { part, label: challenge.slots[index].label }));
  };

  const remove = (index: number) => {
    const part = filled[index];
    if (part === null) return;
    setFilled(filled.map((current, at) => (at === index ? null : current)));
    setStatus(t("scheme.removed", { part }));
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t("scheme.help")}</p>
      <section aria-labelledby="scheme-slots" className="flex flex-col gap-2">
        <h3 id="scheme-slots" className="text-sm font-medium">
          {t("scheme.slots")}
        </h3>
        <ol className="flex flex-col items-stretch gap-1 sm:flex-row sm:items-center">
          {challenge.slots.map((slot, index) => {
            const part = filled[index];

            return (
              <Fragment key={slot.label}>
                {index > 0 && (
                  <li aria-hidden="true" className="flex justify-center text-muted-foreground">
                    <ArrowDown className="size-4 sm:hidden" />
                    <ArrowRight className="hidden size-4 sm:block" />
                  </li>
                )}
                <li className="min-w-0 flex-1">
                  <Button
                    variant="outline"
                    size="touch"
                    disabled={isLocked || part === null}
                    aria-label={t("scheme.slot", {
                      label: slot.label,
                      part: part ?? t("scheme.empty"),
                    })}
                    onClick={() => {
                      remove(index);
                    }}
                    className={cn(
                      "h-auto w-full flex-col items-start gap-0.5 px-3 py-2 text-left whitespace-normal disabled:opacity-100",
                      part === null && "border-dashed",
                    )}
                  >
                    <span className="text-xs text-muted-foreground">{slot.label}</span>
                    <span className={cn("text-sm", part === null && "text-muted-foreground")}>
                      {part ?? t("scheme.empty")}
                    </span>
                  </Button>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </section>
      <section aria-labelledby="scheme-parts" className="flex flex-col gap-2">
        <h3 id="scheme-parts" className="text-sm font-medium">
          {t("scheme.parts")}
        </h3>
        <ul className="flex min-h-11 flex-wrap gap-2">
          {tray.map((part) => (
            <li key={part}>
              <Button
                variant="secondary"
                size="touch"
                disabled={isLocked || isFull}
                className="h-auto py-2 whitespace-normal"
                onClick={() => {
                  place(part);
                }}
              >
                {part}
              </Button>
            </li>
          ))}
        </ul>
      </section>
      <p role="status" className="sr-only">
        {status}
      </p>
      {!isLocked && (
        <div>
          <Button
            size="touch"
            disabled={!isFull}
            onClick={() => {
              const right = slotsRight(filled, challenge);
              onCheck(right === total, t("schemeHint", { count: right, total }));
            }}
          >
            {t("check")}
          </Button>
        </div>
      )}
    </div>
  );
}

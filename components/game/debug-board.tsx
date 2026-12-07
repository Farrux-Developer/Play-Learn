"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { Button } from "@/components/ui/button";
import type { DebugChallenge } from "@/content/island-schema";
import { shuffledIndexes } from "@/lib/checks/answers";
import { isDebugRight } from "@/lib/game/challenges";

// Code with one wrong line: the line is picked from the code itself, then its fix. Two radio groups,
// so the keyboard moves through each with the arrows.
export function DebugBoard({
  challenge,
  isLocked,
  onCheck,
}: {
  challenge: DebugChallenge;
  isLocked: boolean;
  onCheck: (isRight: boolean, hint: string) => void;
}) {
  const t = useTranslations("Game.challenge");
  const [line, setLine] = useState<number | null>(null);
  const [fix, setFix] = useState<number | null>(null);
  // The course lists the right fix first; on screen the fixes come in an order of their own, the
  // same on every visit.
  const fixOrder = shuffledIndexes(challenge.fixes.length, challenge.id);

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-2 text-sm font-medium">{t("debug.line")}</legend>
        {challenge.code.map((code, index) => (
          <ChoiceRow key={index} className="gap-2 py-1 has-disabled:cursor-default">
            <input
              type="radio"
              name={`${challenge.id}-line`}
              checked={line === index}
              disabled={isLocked}
              onChange={() => {
                setLine(index);
              }}
              className={choiceInput}
            />
            <span className="sr-only">{t("debug.lineNumber", { number: index + 1 })}</span>
            <span
              aria-hidden="true"
              className="w-4 shrink-0 text-right text-xs text-muted-foreground tabular-nums"
            >
              {index + 1}
            </span>
            <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-xs sm:text-sm">
              <code>{code}</code>
            </pre>
          </ChoiceRow>
        ))}
      </fieldset>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-2 text-sm font-medium">{t("debug.fix")}</legend>
        {fixOrder.map((index) => (
          <ChoiceRow key={index} className="gap-2 py-1 has-disabled:cursor-default">
            <input
              type="radio"
              name={`${challenge.id}-fix`}
              checked={fix === index}
              disabled={isLocked}
              onChange={() => {
                setFix(index);
              }}
              className={choiceInput}
            />
            <pre className="min-w-0 flex-1 overflow-x-auto font-mono text-xs sm:text-sm">
              <code>{challenge.fixes[index]}</code>
            </pre>
          </ChoiceRow>
        ))}
      </fieldset>
      {!isLocked && (
        <div>
          <Button
            size="touch"
            disabled={line === null || fix === null}
            onClick={() => {
              onCheck(isDebugRight(line, fix, challenge), t("debugHint"));
            }}
          >
            {t("check")}
          </Button>
        </div>
      )}
    </div>
  );
}

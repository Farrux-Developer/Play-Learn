"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import { cue } from "@/store/sound-store";

// The state of a code, SQL or page check: running it, its result, and how often it failed.
export function useCheck(onPass: () => void) {
  const t = useTranslations("Lesson.check");
  const [outcome, setOutcome] = useState<CheckOutcome>();
  const [isChecking, setChecking] = useState(false);
  const [failures, setFailures] = useState(0);

  async function check(run: () => Promise<CheckOutcome>) {
    if (isChecking) return;
    setChecking(true);
    setOutcome(undefined);
    let result: CheckOutcome;
    try {
      result = await run();
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      result = failedOutcome(t("didNotStart", { reason }));
    }
    setOutcome(result);
    setChecking(false);
    if (result.passed) {
      cue("success");
      onPass();
    } else setFailures((count) => count + 1);
  }

  return {
    outcome,
    isChecking,
    failures,
    check,
    clear: () => {
      setOutcome(undefined);
    },
  };
}

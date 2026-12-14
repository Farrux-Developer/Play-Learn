"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { StatusShape } from "@/components/games/status-shape";
import { RichText } from "@/components/lesson/rich-text";

// What a mission checks, one sentence each, ticked while the learner works, in every game. `met`
// holds one state per check: true when it holds (●), false when it does not (▲), undefined when it
// has not been checked yet (○), for code that runs only when asked. Each state is a shape and a
// word under the sentence, never colour alone. `notes` may add, per check, what was measured
// ("7 of 8 berries", "p95 = 180 ms"), as the game words it.
export function Checklist({
  checks,
  met,
  notes,
  testId = "checklist",
}: {
  checks: readonly string[];
  met: readonly (boolean | undefined)[];
  notes?: readonly (string | undefined)[];
  testId?: string;
}) {
  const t = useTranslations("GameKit");
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3 id={headingId} className="text-sm font-medium">
        {t("checklist")}
      </h3>
      <ul className="flex flex-col gap-2 text-sm" data-testid={testId}>
        {checks.map((check, index) => {
          const state = met.at(index);
          const note = notes?.at(index);
          return (
            <li
              key={check}
              data-met={state === undefined ? "unknown" : String(state)}
              className="flex items-start gap-2.5"
            >
              <StatusShape
                status={state === true ? "ok" : state === false ? "check" : "pending"}
                className="mt-2"
              />
              <div className="min-w-0">
                <RichText text={check} />
                <p className="flex flex-wrap items-baseline gap-x-3 text-muted-foreground">
                  {/* Before the first check the hollow shape says enough for the eye. */}
                  <span className={state === undefined ? "sr-only" : "text-label uppercase"}>
                    {state === true ? t("met") : state === false ? t("unmet") : t("unknown")}
                  </span>
                  {note !== undefined && <span className="tabular-nums">{note}</span>}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

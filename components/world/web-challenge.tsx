"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { useCheck } from "@/components/lesson/use-check";
import type { WebSource } from "@/content/schema";
import type { WebChallenge } from "@/content/world-schema";
import { measureWebSource } from "@/lib/checks/measure";
import { checkWebTask } from "@/lib/checks/web";
import { sceneFromMeasure } from "@/lib/world/mappings";
import { useDraftStore } from "@/store/draft-store";
import { useWorldStore } from "@/store/world-store";

// How long the learner pauses typing before the scene reads their page.
const MEASURE_DELAY_MS = 300;

// The learner edits one part of a page, its HTML or its CSS. While they type, the page is
// rendered in a hidden frame and the scene reads its boxes and styles; "Check" runs the checks.
export function WebChallengeBody({
  challenge,
  onSolve,
}: {
  challenge: WebChallenge;
  onSolve: () => void;
}) {
  const t = useTranslations("World.player");
  const tSandbox = useTranslations("Sandbox");
  const key = `world:${challenge.id}`;
  const draft = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const layout = useWorldStore((state) => state.layout);
  const showScene = useWorldStore((state) => state.showScene);
  const { outcome, isChecking, check, clear } = useCheck(onSolve);
  const { editable } = challenge;
  const fixed = editable === "css" ? "html" : "css";
  const text = draft ?? challenge.starter[editable];
  const html = editable === "html" ? text : challenge.starter.html;
  const css = editable === "css" ? text : challenge.starter.css;

  useEffect(() => {
    let isCurrent = true;
    const source: WebSource = { html, css };
    const selectors = Object.values(challenge.measure);
    const timer = setTimeout(() => {
      measureWebSource(source, selectors)
        .then((measured) => {
          if (isCurrent) showScene(sceneFromMeasure(measured, challenge, layout));
        })
        .catch((error: unknown) => {
          // The scene keeps what it showed; the checks still say what is wrong.
          console.warn(error);
        });
    }, MEASURE_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [html, css, challenge, layout, showScene]);

  const run = () => {
    void check(() => checkWebTask({ html, css }, challenge.checks, sandboxMessages(tSandbox)));
  };

  return (
    <div className="flex flex-col gap-4">
      {challenge.starter[fixed] !== "" && (
        <details className="rounded-lg border bg-background p-3">
          <summary className="cursor-pointer text-sm font-medium">
            {fixed === "html" ? t("fixedHtml") : t("fixedCss")}
          </summary>
          <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
            <code>{challenge.starter[fixed].trim()}</code>
          </pre>
        </details>
      )}
      <CodeEditor
        id={`${challenge.id}-${editable}`}
        label={t("editorWeb", { part: editable.toUpperCase() })}
        value={text}
        onChange={(value) => {
          saveDraft(key, value);
        }}
        onRun={run}
      />
      <CheckButtons
        isChecking={isChecking}
        onCheck={run}
        onReset={() => {
          clearDraft(key);
          clear();
        }}
      />
      <CheckResults outcome={outcome} />
    </div>
  );
}

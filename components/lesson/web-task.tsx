"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { Help } from "@/components/lesson/help";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { useCheck } from "@/components/lesson/use-check";
import type { WebTask } from "@/content/schema";
import { useFrameFocus } from "@/hooks/use-frame-focus";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { buildWebDocument, checkWebTask } from "@/lib/checks/web";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

// The value as it was after the learner paused typing.
function usePaused(value: string, delayMs: number): string {
  const [paused, setPaused] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPaused(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return paused;
}

// A task answered with a page: HTML, and CSS where the task styles it.
export function WebTaskBody({ task, onSolve }: { task: WebTask; onSolve: () => void }) {
  const t = useTranslations("Lesson.web");
  const tSandbox = useTranslations("Sandbox");
  const htmlKey = `${task.id}:html`;
  const cssKey = `${task.id}:css`;
  const savedHtml = useDraftStore((state) => state.drafts[htmlKey]);
  const savedCss = useDraftStore((state) => state.drafts[cssKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const { outcome, isChecking, failures, check, clear } = useCheck(onSolve);
  const html = savedHtml ?? task.starter.html;
  const css = savedCss ?? task.starter.css;
  const usesCss = task.starter.css !== "" || task.solution.css !== "";
  const preview = usePaused(buildWebDocument({ html, css }), 400);
  const previewArea = useRef<HTMLDivElement>(null);
  const isPreviewNear = useNearViewport(previewArea);
  const previewFrame = useRef<HTMLIFrameElement>(null);
  useFrameFocus(previewFrame);

  const run = () => {
    void check(() => checkWebTask({ html, css }, task.checks, sandboxMessages(tSandbox)));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <CodeEditor
            id={`${task.id}-html`}
            label="HTML"
            fileName="index.html"
            value={html}
            onChange={(value) => {
              saveDraft(htmlKey, value);
            }}
            onRun={run}
          />
          {usesCss && (
            <CodeEditor
              id={`${task.id}-css`}
              label="CSS"
              fileName="style.css"
              value={css}
              onChange={(value) => {
                saveDraft(cssKey, value);
              }}
              onRun={run}
            />
          )}
        </div>
        {/* The preview is a panel as the editors are, its strip at the top, and the learner's
            page in a white frame inside it: a page is white until its CSS says otherwise. */}
        <div
          ref={previewArea}
          className={cn(cardVariants({ padding: "none" }), "flex min-w-0 flex-col")}
        >
          <p className="flex min-h-10 items-center border-b px-4 py-2 text-sm font-medium">
            {t("preview")}
          </p>
          <div className="flex flex-1 flex-col p-2">
            {isPreviewNear ? (
              // An empty sandbox: no scripts, and no access to this page.
              <iframe
                ref={previewFrame}
                title={t("previewTitle", { title: task.title })}
                sandbox=""
                srcDoc={preview}
                className="min-h-64 w-full flex-1 resize-y rounded-sm border bg-white"
              />
            ) : (
              // The preview is drawn when the task comes near the screen. Drawn with the page, the
              // previews of a whole lesson would load before anything else could respond.
              <div className="min-h-64 w-full flex-1 rounded-sm border bg-white">
                <p className="sr-only">{t("previewPending")}</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <CheckButtons
        isChecking={isChecking}
        onCheck={run}
        onReset={() => {
          clearDraft(htmlKey);
          clearDraft(cssKey);
          clear();
        }}
      />
      <CheckResults outcome={outcome} />
      <Help
        hints={task.hints}
        solution={[
          { label: "HTML", code: task.solution.html.trim() },
          ...(usesCss ? [{ label: "CSS", code: task.solution.css.trim() }] : []),
        ]}
        canSeeSolution={failures > 0}
      />
    </div>
  );
}

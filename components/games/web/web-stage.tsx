"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BlocksBoard } from "@/components/challenge/blocks-board";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { WorldView } from "@/components/games/web/world-view";
import { CodeEditor } from "@/components/lesson/code-editor";
import type { WebStage as Stage } from "@/content/games/web";
import type { WebSource } from "@/content/schema";
import { compareSnapshots } from "@/lib/games/web/compare";
import { measureWorld } from "@/lib/games/web/measure";
import { parseArrangement, parsePage, solutionSource, stageSource } from "@/lib/games/web/source";
import { useDraftStore } from "@/store/draft-store";

// How long the learner pauses before the HUD's bar measures their world against the sketch.
const MEASURE_DELAY_MS = 300;

function Fixed({ label, code }: { label: string; code: string }) {
  return (
    <details className="rounded-2xl border bg-background p-4">
      <summary className="cursor-pointer text-sm font-medium">{label}</summary>
      <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
        <code>{code}</code>
      </pre>
    </details>
  );
}

type WebStageProps = {
  stage: Stage;
  // Where the draft is kept (lib/games/module.ts, draftKey).
  draftKey: string;
  onChange: () => void;
  onProgress: (progress: { done: number; total: number }) => void;
  onCheck: () => void;
};

// A stage of World Builder: the world with its sketch, and under it the learner's tool, the
// blocks of the page or the editor of its CSS, or both of its parts for the boss.
export function WebStage({ stage, draftKey, onChange, onProgress, onCheck }: WebStageProps) {
  const t = useTranslations("Game.web");
  const draft = useDraftStore((state) => state.drafts[draftKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const [showSketch, setShowSketch] = useState(true);
  const source = stageSource(stage, draft);
  const sketch = useMemo(() => solutionSource(stage), [stage]);
  const target = useRef<ReturnType<typeof measureWorld> | null>(null);

  const save = useCallback(
    (text: string) => {
      saveDraft(draftKey, text);
      onChange();
    },
    [draftKey, saveDraft, onChange],
  );

  // The HUD's bar follows the work, a moment after each change.
  const { html, css } = source;
  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(() => {
      target.current ??= measureWorld(sketch);
      Promise.all([measureWorld({ html, css }), target.current])
        .then(([actual, wanted]) => {
          if (!isCurrent) return;
          const { matched, total } = compareSnapshots(actual, wanted);
          onProgress({ done: matched, total });
        })
        .catch((error: unknown) => {
          console.warn(error);
        });
    }, MEASURE_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [html, css, sketch, onProgress]);

  return (
    <div className="flex flex-col gap-4">
      <WorldView source={source} sketch={sketch} showSketch={showSketch} />
      <ChoiceRow className="self-start">
        <input
          type="checkbox"
          checked={showSketch}
          onChange={(event) => {
            setShowSketch(event.target.checked);
          }}
          className={choiceInput}
        />
        {t("showSketch")}
      </ChoiceRow>
      <p className="text-sm text-muted-foreground">{t("sketchHint")}</p>
      {stage.kind === "blocks" && (
        <>
          <Fixed label={t("fixedCss")} code={stage.css} />
          <BlocksBoard
            id="web-blocks"
            zone="page"
            blocks={stage.blocks}
            arrangement={parseArrangement(draft, stage)}
            onChange={(next) => {
              save(JSON.stringify(next));
            }}
          />
        </>
      )}
      {stage.kind === "css" && (
        <>
          <Fixed label={t("fixedHtml")} code={stage.html} />
          <CodeEditor
            id="web-css"
            label={t("editorCss")}
            value={source.css}
            onChange={save}
            onRun={onCheck}
          />
        </>
      )}
      {stage.kind === "page" && (
        <PageEditors
          page={parsePage(draft, stage.starter)}
          onChange={(page) => {
            save(JSON.stringify(page));
          }}
          onCheck={onCheck}
        />
      )}
    </div>
  );
}

function PageEditors({
  page,
  onChange,
  onCheck,
}: {
  page: WebSource;
  onChange: (page: WebSource) => void;
  onCheck: () => void;
}) {
  const t = useTranslations("Game.web");

  return (
    <div className="flex flex-col gap-4">
      <CodeEditor
        id="web-html"
        label={t("editorHtml")}
        value={page.html}
        onChange={(html) => {
          onChange({ ...page, html });
        }}
        onRun={onCheck}
      />
      <CodeEditor
        id="web-css"
        label={t("editorCss")}
        value={page.css}
        onChange={(css) => {
          onChange({ ...page, css });
        }}
        onRun={onCheck}
      />
    </div>
  );
}

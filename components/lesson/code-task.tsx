"use client";

import { useTranslations } from "next-intl";
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { Help } from "@/components/lesson/help";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { useCheck } from "@/components/lesson/use-check";
import type { CodeTask, SqlTask } from "@/content/schema";
import { useDraftStore } from "@/store/draft-store";

// The sandbox is downloaded only when the learner starts working on a task.
const sandbox = () => import("@/lib/sandbox/client");

const languageNames = {
  javascript: "JavaScript",
  typescript: "TypeScript",
  jsx: "React (JSX)",
  tsx: "React (TSX)",
  sql: "SQL",
};

// The file each kind of code would live in, for the editor panel's strip.
const fileNames = {
  javascript: "main.js",
  typescript: "main.ts",
  jsx: "App.jsx",
  tsx: "App.tsx",
  sql: "query.sql",
};

// A task answered with code: JavaScript, TypeScript, React or SQL.
export function CodeTaskBody({ task, onSolve }: { task: CodeTask | SqlTask; onSolve: () => void }) {
  const t = useTranslations("Lesson.code");
  const tSandbox = useTranslations("Sandbox");
  const draft = useDraftStore((state) => state.drafts[task.id]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const { outcome, isChecking, failures, check, clear } = useCheck(onSolve);
  const code = draft ?? task.starter;
  const language = task.type === "sql" ? "sql" : task.language;

  const run = () => {
    void check(async () => {
      const { checkCode, checkSql } = await sandbox();

      const messages = sandboxMessages(tSandbox);

      return task.type === "sql" ? checkSql(task, code, messages) : checkCode(task, code, messages);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {task.type === "sql" && (
        <details className="rounded-tile border bg-background p-4">
          <summary className="cursor-pointer text-sm font-medium">{t("tables")}</summary>
          <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
            <code>{task.setup.trim()}</code>
          </pre>
        </details>
      )}
      {task.type === "code" && task.html !== undefined && task.html !== "" && (
        <details className="rounded-tile border bg-background p-4">
          <summary className="cursor-pointer text-sm font-medium">{t("page")}</summary>
          <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
            <code>{task.html.trim()}</code>
          </pre>
        </details>
      )}
      <CodeEditor
        id={`${task.id}-editor`}
        label={t("editor", { language: languageNames[language] })}
        fileName={fileNames[language]}
        value={code}
        onChange={(value) => {
          saveDraft(task.id, value);
        }}
        onRun={run}
        onFocus={() => {
          // Fetch the compiler while the learner is typing, so the first check is quick.
          if (task.type === "code") {
            void sandbox().then(({ preloadCompiler }) => {
              preloadCompiler(sandboxMessages(tSandbox));
            });
          }
        }}
      />
      <CheckButtons
        isChecking={isChecking}
        onCheck={run}
        onReset={() => {
          clearDraft(task.id);
          clear();
        }}
      />
      <CheckResults outcome={outcome} />
      <Help
        hints={task.hints}
        solution={[{ label: t("solution"), code: task.solution.trim() }]}
        canSeeSolution={failures > 0}
      />
    </div>
  );
}

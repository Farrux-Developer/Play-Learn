"use client";

import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { Help } from "@/components/lesson/help";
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

// A task answered with code: JavaScript, TypeScript, React or SQL.
export function CodeTaskBody({ task, onSolve }: { task: CodeTask | SqlTask; onSolve: () => void }) {
  const draft = useDraftStore((state) => state.drafts[task.id]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const { outcome, isChecking, failures, check, clear } = useCheck(onSolve);
  const code = draft ?? task.starter;
  const language = task.type === "sql" ? "sql" : task.language;

  const run = () => {
    void check(async () => {
      const { checkCode, checkSql } = await sandbox();

      return task.type === "sql" ? checkSql(task, code) : checkCode(task, code);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {task.type === "sql" && (
        <details className="rounded-lg border bg-background p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Таблицы этого задания (как они создаются)
          </summary>
          <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
            <code>{task.setup.trim()}</code>
          </pre>
        </details>
      )}
      {task.type === "code" && task.html !== undefined && task.html !== "" && (
        <details className="rounded-lg border bg-background p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Страница, с которой работает ваш код (HTML)
          </summary>
          <pre tabIndex={0} className="mt-2 overflow-x-auto text-xs leading-5">
            <code>{task.html.trim()}</code>
          </pre>
        </details>
      )}
      <CodeEditor
        id={`${task.id}-editor`}
        label={`Ваш код: ${languageNames[language]}`}
        value={code}
        onChange={(value) => {
          saveDraft(task.id, value);
        }}
        onRun={run}
        onFocus={() => {
          // Fetch the compiler while the learner is typing, so the first check is quick.
          if (task.type === "code") {
            void sandbox().then(({ preloadCompiler }) => {
              preloadCompiler();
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
        solution={[{ label: "Одно из решений", code: task.solution.trim() }]}
        canSeeSolution={failures > 0}
      />
    </div>
  );
}

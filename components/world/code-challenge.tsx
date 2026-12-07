"use client";

import { useTranslations } from "next-intl";
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { useCheck } from "@/components/lesson/use-check";
import type { CodeChallenge } from "@/content/world-schema";
import { sanitizeCommands } from "@/lib/world/commands";
import { sceneFromCommands } from "@/lib/world/mappings";
import { initialScene } from "@/lib/world/scene-state";
import { useDraftStore } from "@/store/draft-store";
import { useWorldStore } from "@/store/world-store";

// The sandbox is downloaded only when the learner starts working on a challenge.
const sandbox = () => import("@/lib/sandbox/client");

// A few lines of JavaScript with the world API at hand. They run on "Check" (or Ctrl/Cmd with
// Enter), never while typing: half-typed code would run loops and throw at every key. What the
// code asked the world to do is replayed in the scene.
export function CodeChallengeBody({
  challenge,
  onSolve,
}: {
  challenge: CodeChallenge;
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
  const code = draft ?? challenge.starter;

  const run = () => {
    void check(async () => {
      const { checkWorldCode } = await sandbox();
      const result = await checkWorldCode(challenge, code, sandboxMessages(tSandbox));
      // Checked again here: in the worker, the learner's code could reshape the list.
      showScene(sceneFromCommands(sanitizeCommands(result.commands), layout));

      return result;
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <CodeEditor
        id={`${challenge.id}-editor`}
        label={t("editorCode")}
        value={code}
        onChange={(value) => {
          saveDraft(key, value);
        }}
        onRun={run}
        onFocus={() => {
          // Fetch the compiler while the learner is typing, so the first check is quick.
          void sandbox().then(({ preloadCompiler }) => {
            preloadCompiler(sandboxMessages(tSandbox));
          });
        }}
      />
      <CheckButtons
        isChecking={isChecking}
        onCheck={run}
        onReset={() => {
          clearDraft(key);
          clear();
          // The scene shows what the code built; with the code gone, so is what it built.
          showScene(initialScene(layout));
        }}
      />
      <CheckResults outcome={outcome} />
    </div>
  );
}

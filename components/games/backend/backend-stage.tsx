"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { ServerRoom } from "@/components/games/backend/server-room";
import { CodeEditor } from "@/components/lesson/code-editor";
import { RichText } from "@/components/lesson/rich-text";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { Button } from "@/components/ui/button";
import type { BackendStage as Stage } from "@/content/games/backend";
import { useMediaQuery } from "@/hooks/use-media-query";
import { RunTimeout, dispatchInWorker } from "@/lib/games/backend/dispatcher";
import { progressOf, summarize } from "@/lib/games/backend/judge";
import type { Run } from "@/lib/games/backend/simulate";
import { describeError } from "@/lib/sandbox/errors";
import { useDraftStore } from "@/store/draft-store";

// How long one tick of the traffic takes on screen, and the longest a run may take to play out.
const TICK_PLAY_MS = 90;
const MAX_PLAY_MS = 6000;

// Where the host's check shows the run it made: the stage registers a function that takes it.
export type ShowRun = (source: string, run: Run) => void;

type BackendStageProps = {
  stage: Stage;
  draftKey: string;
  onChange: () => void;
  onProgress: (progress: { done: number; total: number }) => void;
  onCheck: () => void;
  register: (show: ShowRun | null) => void;
};

function Stats({ stage, run }: { stage: Stage; run: Run }) {
  const t = useTranslations("Game.backend");
  const tSandbox = useTranslations("Sandbox");
  if (run.error) {
    const reason =
      run.error.kind === "missing"
        ? t("problems.missing", { name: run.error.name })
        : describeError(
            Object.assign(new Error(run.error.message), { name: run.error.name }),
            sandboxMessages(tSandbox),
          );

    return <p className="whitespace-pre-line">{t("stopped", { reason })}</p>;
  }
  const summary = summarize(run);
  const lines: string[] = [];
  switch (stage.kind) {
    case "route":
      lines.push(t("stats.routed", { served: summary.served, total: summary.total }));
      break;
    case "cache":
      lines.push(
        t("stats.answered", { served: summary.served, total: summary.total }),
        t("stats.average", { ms: summary.averageMs }),
        t("stats.queries", { count: summary.dbQueries }),
      );
      break;
    case "balance":
      lines.push(
        t("stats.served", { served: summary.served, total: summary.total }),
        t("stats.dropped", { count: summary.dropped }),
        t("stats.average", { ms: summary.averageMs }),
      );
      break;
    case "ddos":
      lines.push(
        t("stats.users", { served: summary.usersServed, total: summary.users }),
        t("stats.rejected", { count: summary.rejected }),
        t("stats.dropped", { count: summary.dropped }),
      );
      break;
  }

  return lines.map((line) => <p key={line}>{line}</p>);
}

// A stage of Server Dispatcher: the server room, the learner's code under it, and the numbers of
// the last run of the traffic through that code.
export function BackendStage({
  stage,
  draftKey,
  onChange,
  onProgress,
  onCheck,
  register,
}: BackendStageProps) {
  const t = useTranslations("Game.backend");
  const draft = useDraftStore((state) => state.drafts[draftKey]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const source = draft ?? stage.starter;
  const [result, setResult] = useState<{ source: string; run: Run } | null>(null);
  const [time, setTime] = useState(0);
  const [status, setStatus] = useState<"idle" | "running" | "tooLong">("idle");
  const [announcement, setAnnouncement] = useState("");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  // A run of other code no longer describes the room.
  const run = result?.source === source ? result.run : null;
  const end = run ? run.end + 1 : 0;
  const shownTime = reducedMotion ? end : Math.min(time, end);

  const show = useCallback<ShowRun>(
    (ranSource, ran) => {
      setResult({ source: ranSource, run: ran });
      setTime(0);
      setStatus("idle");
      setAnnouncement(t("finished"));
    },
    [t],
  );

  useEffect(() => {
    register(show);

    return () => {
      register(null);
    };
  }, [register, show]);

  // The run plays out tick by tick.
  useEffect(() => {
    if (!run || reducedMotion) return;
    const last = run.end + 1;
    const duration = Math.min(MAX_PLAY_MS, last * TICK_PLAY_MS);
    let begin: number | null = null;
    let request = requestAnimationFrame(function tick(now) {
      begin ??= now;
      const next = Math.min(last, ((now - begin) / duration) * last);
      setTime(next);
      if (next < last) request = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(request);
    };
  }, [run, reducedMotion]);

  useEffect(() => {
    onProgress(progressOf(stage, run));
  }, [stage, run, onProgress]);

  const change = (value: string) => {
    saveDraft(draftKey, value);
    onChange();
  };

  const runNow = () => {
    setStatus("running");
    setAnnouncement(t("running"));
    dispatchInWorker(stage, source).then(
      (ran) => {
        show(source, ran);
      },
      (error: unknown) => {
        if (!(error instanceof RunTimeout)) console.warn(error);
        setStatus("tooLong");
        setAnnouncement(t("tooLong"));
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <figure className="flex flex-col gap-2">
        <div
          data-testid="server-room"
          className="relative aspect-[16/9] w-full overflow-hidden rounded-tile border"
        >
          <ServerRoom kind={stage.kind} traffic={stage.traffic} run={run} time={shownTime} />
        </div>
        <figcaption className="flex flex-col gap-1 text-sm text-muted-foreground">
          <span>{t("legendPackets")}</span>
          <span>{t("legendClients")}</span>
          {stage.kind === "ddos" && <span>{t("legendBots")}</span>}
          <span>{t(`legend.${stage.kind}`)}</span>
        </figcaption>
      </figure>

      <div data-testid="room-stats" className="flex flex-col gap-1 text-sm font-medium">
        {run ? (
          <Stats stage={stage} run={run} />
        ) : (
          <p>{status === "tooLong" ? t("tooLong") : t("notRun")}</p>
        )}
      </div>

      <section aria-labelledby="backend-api" className="flex flex-col gap-2 text-sm">
        <h3 id="backend-api" className="font-medium">
          {t("apiTitle")}
        </h3>
        <RichText text={t(`api.${stage.kind}`)} />
      </section>

      <CodeEditor
        id="backend-code"
        label={t("editor")}
        value={source}
        onChange={change}
        onRun={onCheck}
      />

      <Button
        type="button"
        size="touch"
        variant="secondary"
        className="self-start"
        disabled={status === "running"}
        onClick={runNow}
      >
        {status === "running" ? t("running") : t("run")}
      </Button>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}

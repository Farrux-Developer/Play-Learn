"use client";

import { Crown, PartyPopper, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { HintLadder } from "@/components/challenge/hint-ladder";
import { FirstMoves, type Moves } from "@/components/games/mission/first-moves";
import { useMissionHelp } from "@/hooks/use-mission-help";
import { Checklist } from "@/components/games/checklist";
import type { BriefingWords } from "@/components/games/mission-briefing";
import { MentorTalk } from "@/components/games/mission/mentor-talk";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { type MissionGameId, useGameWords } from "@/components/games/mission/use-game-words";
import { RichLine } from "@/components/lesson/rich-text";
import { Button, buttonVariants } from "@/components/ui/button";
import { useGuideNews } from "@/hooks/use-guide-news";
import { useStickyTop } from "@/hooks/use-sticky-top";
import { Link } from "@/i18n/navigation";
import { automaticHints } from "@/lib/games/coaching";
import { cn } from "@/lib/utils";

const noHints: readonly string[] = [];

// What the last check said: nothing yet, still running, not there yet, won, or stopped by an error
// that `message` explains.
export type MissionVerdict =
  { state: "idle" | "checking" | "wrong" | "won" } | { state: "stopped"; message: string };

type MissionFrameProps = {
  game: MissionGameId;
  moves?: Moves;
  words: BriefingWords & { readonly hints: readonly string[]; readonly checks: readonly string[] };
  isBoss: boolean;
  context: MissionPlayContext;
  // The world of the mission: its 3D scene or picture, and what is told about it.
  view: ReactNode;
  // What the learner sets or writes.
  children: ReactNode;
  // One state per check of the words; undefined while it has not been checked.
  met: readonly (boolean | undefined)[];
  notes?: readonly (string | undefined)[];
  // What was wrong, in sentences, under the verdict. Without any, the verdict names the first check
  // that does not hold.
  problems?: readonly string[];
  verdict: MissionVerdict;
  onCheck: () => void;
  // Something else runs: "Check" waits for it.
  isBusy?: boolean;
  // More buttons beside "Check".
  actions?: ReactNode;
  // The code under the hood, and whatever else is there to read, last of all.
  hood?: ReactNode;
  // The keys of the mission's drafts, which "Start over" forgets.
  drafts: readonly string[];
};

// One mission in play, in the places that MissionGame keeps under its steps and beside its briefing:
// the world on the left with the mentor under it, the work on the right. "Check", with its verdict, stays at the bottom of a
// wide window while the work is longer than it, so it is always in sight; the hints, the checks and
// the code under the hood follow.
export function MissionFrame({
  game,
  moves,
  words,
  isBoss,
  context,
  view,
  children,
  met,
  notes,
  problems = [],
  verdict,
  onCheck,
  isBusy = false,
  actions,
  hood,
  drafts,
}: MissionFrameProps) {
  const t = useGameWords(game);
  const tKit = useTranslations("GameKit");
  const [hintsOpen, setHintsOpen] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const { solo, index, next, onPick, onStartOver } = context;
  const classic = game === "city" && solo;
  const suggested = automaticHints(index, attempts, words.hints.length);
  const column = useRef<HTMLDivElement>(null);
  useStickyTop(column);
  useGuideNews(solo ? noHints : words.hints, verdict.state, isBoss);
  const missing = words.checks.at(
    Math.max(
      0,
      met.findIndex((value) => value !== true),
    ),
  );
  const panel = useRef<HTMLElement>(null);
  const guided = solo ? undefined : moves;
  const busy = isBusy || verdict.state === "checking";
  useMissionHelp(
    panel,
    !solo && !busy && verdict.state !== "won",
    guided,
    missing,
    hintsOpen < words.hints.length,
  );
  const controls = (
    <fieldset
      data-controls
      disabled={busy}
      className="flex min-w-0 flex-col gap-4 lg:**:scroll-mb-28"
    >
      {children}
    </fieldset>
  );
  const said =
    verdict.state === "wrong" && problems.length === 0 && missing !== undefined
      ? [missing]
      : problems;

  return (
    <>
      <div
        ref={column}
        className="order-3 flex min-w-0 flex-col gap-3 max-lg:contents lg:sticky lg:col-start-1 lg:row-span-2 lg:row-start-2"
      >
        <div className="order-3 flex min-w-0 flex-col gap-3">{view}</div>
        <div className="order-5">
          <MentorTalk beats={words.beats} />
        </div>
      </div>
      <section
        ref={panel}
        aria-label={t("workLabel")}
        className={cn(
          cardVariants({ padding: "compact" }),
          "order-4 flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-3",
        )}
      >
        {guided && verdict.state !== "won" && <FirstMoves moves={guided} disabled={busy} />}
        {!guided && controls}
        {classic && (
          <>
            {hood}
            <Checklist checks={words.checks} met={met} />
          </>
        )}
        <div
          data-sticky-bar
          className={cn(
            "z-10 -mx-4 flex flex-col gap-3 border-y bg-popover px-4 py-3 sm:-mx-5 sm:px-5",
            !guided && "lg:sticky lg:bottom-0",
          )}
        >
          <div
            role="status"
            data-testid="mission-verdict"
            data-state={verdict.state}
            className="flex flex-col gap-2 empty:hidden"
          >
            {verdict.state === "wrong" && <p className="font-medium">{tKit("missing")}</p>}
            {verdict.state === "stopped" && <p className="font-medium">{verdict.message}</p>}
            {verdict.state !== "won" && said.length > 0 && (
              <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                {said.map((problem) => (
                  <li key={problem}>
                    <RichLine text={problem} />
                  </li>
                ))}
              </ul>
            )}
            {verdict.state === "won" && (
              <div className="tile-lay flex flex-col gap-3 rounded-tile border border-success/50 bg-success/10 p-4">
                <p className="flex items-center gap-2 font-medium">
                  {isBoss ? (
                    <Crown aria-hidden="true" className="size-6 shrink-0 text-warning" />
                  ) : (
                    <PartyPopper aria-hidden="true" className="size-6 shrink-0 text-success" />
                  )}
                  {isBoss ? t("bossWon") : t("won", { title: words.title })}
                </p>
                <div className="flex flex-col gap-1 text-sm" data-testid="learned">
                  <p className="font-medium">{tKit("learned")}</p>
                  <p className="leading-6">
                    <RichLine text={words.learned} />
                  </p>
                </div>
                {next !== undefined ? (
                  <Button
                    type="button"
                    size="touch"
                    className="self-start"
                    onClick={() => {
                      onPick(next);
                    }}
                  >
                    {t("next")}
                  </Button>
                ) : (
                  <Link
                    href="/play"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "touch" }),
                      "self-start",
                    )}
                  >
                    {t("toIslands")}
                  </Link>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="touch"
              variant={verdict.state === "won" ? "outline" : "default"}
              data-check=""
              disabled={busy}
              onClick={() => {
                setAttempts((value) => value + 1);
                onCheck();
              }}
            >
              {verdict.state === "checking" ? t("checking") : t("check")}
            </Button>
            {actions}
            <Button
              type="button"
              variant="outline"
              size="touch"
              disabled={busy}
              onClick={() => {
                onStartOver(drafts);
              }}
            >
              <RotateCcw aria-hidden="true" />
              {t("startOver")}
            </Button>
          </div>
        </div>
        {guided && (
          <>
            <p className="text-sm text-muted-foreground">{tKit("practice")}</p>
            <h3 className="text-sm font-semibold">{tKit("manual")}</h3>
            {controls}
          </>
        )}
        {!solo &&
          (verdict.state === "wrong" || verdict.state === "stopped") &&
          suggested > hintsOpen && (
            <div
              role="status"
              data-testid="coach"
              className="rounded-tile border bg-muted p-4 text-sm"
            >
              <p className="mb-2 font-semibold">{tKit("coach")}</p>
              <RichLine text={words.hints[suggested - 1]} />
            </div>
          )}
        {next !== undefined && verdict.state !== "won" && (
          <Button
            type="button"
            variant="outline"
            size="touch"
            disabled={isBusy || verdict.state === "checking"}
            onClick={() => {
              onPick(next);
            }}
          >
            {tKit("skipStage")}
          </Button>
        )}
        {(!solo || classic) && (
          <HintLadder
            hints={words.hints}
            open={hintsOpen}
            onOpen={() => {
              setHintsOpen((open) => open + 1);
            }}
          />
        )}
        {!classic && (
          <>
            <Checklist
              checks={words.checks}
              // A check that does not hold is called out once the learner has asked, not while they work.
              met={
                verdict.state === "wrong" ? met : met.map((holds) => holds === true || undefined)
              }
              notes={notes}
            />
            {hood}
          </>
        )}
      </section>
    </>
  );
}

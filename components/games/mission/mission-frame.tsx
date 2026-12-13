"use client";

import { Bug, Crown, PartyPopper, RotateCcw } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { HintLadder } from "@/components/challenge/hint-ladder";
import { Checklist } from "@/components/games/checklist";
import { type BriefingWords, MissionBriefing } from "@/components/games/mission-briefing";
import { MentorTalk } from "@/components/games/mission/mentor-talk";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { type MissionGameId, useGameWords } from "@/components/games/mission/use-game-words";
import { RichLine } from "@/components/lesson/rich-text";
import { Button, buttonVariants } from "@/components/ui/button";
import { useGuideNews } from "@/hooks/use-guide-news";
import { useStickyTop } from "@/hooks/use-sticky-top";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// What the last check said: nothing yet, still running, not there yet, won, or stopped by an error
// that `message` explains.
export type MissionVerdict =
  { state: "idle" | "checking" | "wrong" | "won" } | { state: "stopped"; message: string };

type MissionFrameProps = {
  game: MissionGameId;
  words: BriefingWords & { readonly hints: readonly string[]; readonly checks: readonly string[] };
  label: string;
  isBug: boolean;
  isBoss: boolean;
  context: MissionPlayContext;
  // The world of the mission: its 3D scene or picture, and what is told about it.
  view: ReactNode;
  // What the learner sets or writes.
  children: ReactNode;
  // One state per check of the words; undefined while it has not been checked.
  met: readonly (boolean | undefined)[];
  notes?: readonly (string | undefined)[];
  // What was wrong, in sentences, under the verdict.
  problems?: readonly string[];
  verdict: MissionVerdict;
  onCheck: () => void;
  // More buttons beside "Check".
  actions?: ReactNode;
  // The keys of the mission's drafts, which "Start over" forgets.
  drafts: readonly string[];
};

// One mission in play, laid out the same in every game: the world on the left, the briefing and the
// work on the right, with the checklist, the verdict and the hints under the work. The mentor speaks
// under the world, a beat at a time, so what there is to do is on the first screen.
export function MissionFrame({
  game,
  words,
  label,
  isBug,
  isBoss,
  context,
  view,
  children,
  met,
  notes,
  problems = [],
  verdict,
  onCheck,
  actions,
  drafts,
}: MissionFrameProps) {
  const t = useGameWords(game);
  const [hintsOpen, setHintsOpen] = useState(0);
  const { next, onPick, onStartOver } = context;
  const column = useRef<HTMLDivElement>(null);
  useStickyTop(column);
  useGuideNews(words.hints, verdict.state, isBoss);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
      <section
        aria-labelledby="mission-title"
        className={cn(cardVariants(), "order-1 lg:col-start-2 lg:row-start-1")}
      >
        <MissionBriefing
          words={words}
          label={label}
          badge={isBug ? { text: t("bug"), icon: Bug } : undefined}
          hasBeats={false}
        />
      </section>
      <div
        ref={column}
        className="order-2 flex min-w-0 flex-col gap-3 lg:sticky lg:col-start-1 lg:row-span-2 lg:row-start-1"
      >
        {view}
        <MentorTalk beats={words.beats} />
      </div>
      <section
        aria-label={t("workLabel")}
        className={cn(
          cardVariants(),
          "order-3 flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-2",
        )}
      >
        {children}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="touch"
            disabled={verdict.state === "checking"}
            onClick={onCheck}
          >
            {verdict.state === "checking" ? t("checking") : t("check")}
          </Button>
          {actions}
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              onStartOver(drafts);
            }}
          >
            <RotateCcw aria-hidden="true" />
            {t("startOver")}
          </Button>
        </div>
        <div
          role="status"
          data-testid="mission-verdict"
          data-state={verdict.state}
          className="flex flex-col gap-3 empty:hidden"
        >
          {verdict.state === "wrong" && <p className="font-medium">{t("notYet")}</p>}
          {verdict.state === "stopped" && <p className="font-medium">{verdict.message}</p>}
          {verdict.state !== "won" && problems.length > 0 && (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
              {problems.map((problem) => (
                <li key={problem}>
                  <RichLine text={problem} />
                </li>
              ))}
            </ul>
          )}
          {verdict.state === "won" && (
            <div className="tile-lay flex flex-col gap-3 rounded-tile border border-success/50 bg-success/10 p-4 sm:p-5">
              <p className="flex items-center gap-2 font-medium">
                {isBoss ? (
                  <Crown aria-hidden="true" className="size-6 text-warning" />
                ) : (
                  <PartyPopper aria-hidden="true" className="size-6 text-success" />
                )}
                {isBoss ? t("bossWon") : t("won", { title: words.title })}
              </p>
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
        <Checklist checks={words.checks} met={met} notes={notes} />
        <HintLadder
          hints={words.hints}
          open={hintsOpen}
          onOpen={() => {
            setHintsOpen((open) => open + 1);
          }}
        />
      </section>
    </div>
  );
}

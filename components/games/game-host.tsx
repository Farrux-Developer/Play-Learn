"use client";

import { celebrate } from "@/lib/celebrate";
import { Crown, PartyPopper, RotateCcw } from "lucide-react";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { HintLadder } from "@/components/challenge/hint-ladder";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { GameDialog } from "@/components/game/game-dialog";
import { GameHud } from "@/components/games/game-hud";
import { StageBriefing } from "@/components/games/stage-briefing";
import { RichText } from "@/components/lesson/rich-text";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { GameWords } from "@/content/game-schema";
import { useHydrated } from "@/hooks/use-hydrated";
import { Link } from "@/i18n/navigation";
import { firstUnfinishedStage } from "@/lib/game/carousel";
import { BOSS_LEVEL, GAME_LEVELS, gameLevelId } from "@/lib/game/ids";
import { ANNOUNCED_SECONDS, openingStage } from "@/lib/games/clock";
import { hintPrice, stageHintId, stageReward } from "@/lib/games/hints";
import { type Evaluation, type GameModule, type MountContext, draftKey } from "@/lib/games/module";
import type { GameIsland } from "@/lib/games/islands";
import { loadGame } from "@/lib/games/registry";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";
import { useProgressStore } from "@/store/progress-store";

type Verdict =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "wrong"; problems: Evaluation["problems"] }
  | { state: "won"; xp: number; isFirst: boolean }
  | { state: "timeUp" };

const idle: Verdict = { state: "idle" };

// The stage asked for in the address, read once in the browser.
function requestedStage(): string | null {
  return typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("stage");
}

type GameHostProps = {
  island: GameIsland;
  words: GameWords;
  bossName: string;
  // The still picture of the game's first stage, from the server: what shows, in the stage's own
  // box, until the game has loaded.
  picture: ReactNode;
};

// An island's game in play. The game itself, a chunk of its own, draws the inside of the stage;
// around it the host keeps what every game shares: the HUD, the briefing, "Check", the hints and
// their price, the boss's clock, the win and its XP.
export function GameHost({ island, words, bossName, picture }: GameHostProps) {
  const t = useTranslations("Game.host");
  const locale = useLocale();
  const messages = useMessages();
  const isHydrated = useHydrated(useProgressStore);
  const won = useProgressStore((state) => state.completedGameLevels);
  const openedHints = useProgressStore((state) => state.openedHints);
  const winGameLevel = useProgressStore((state) => state.winGameLevel);
  const openLastHint = useProgressStore((state) => state.openLastHint);
  const [game, setGame] = useState<GameModule>();
  const [hasFailed, setFailed] = useState(false);
  const [requested] = useState(requestedStage);
  const [chosen, setChosen] = useState<number>();
  // A new round mounts the stage afresh: after "Start over" and after the clock ran out.
  const [round, setRound] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(idle);
  const [progress, setProgress] = useState<{ done: number; total: number }>();
  const [hintsOpen, setHintsOpen] = useState(0);
  const [hasClock, setClock] = useState(true);
  // Seconds since the stage was mounted, while the boss's clock runs.
  const [elapsed, setElapsed] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const target = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);
  const check = useRef<() => void>(() => undefined);

  // Until saved progress is read the host cannot know where to start, and waits.
  const stage =
    chosen ??
    (isHydrated
      ? openingStage(requested, firstUnfinishedStage(won, island), GAME_LEVELS)
      : undefined);
  const levelId = gameLevelId(island, stage ?? 1);
  const isWon = Object.hasOwn(won, levelId);
  const stageWords = words.stages[(stage ?? 1) - 1];
  const timeLimit = stage === undefined ? undefined : game?.stages.at(stage - 1)?.timeLimit;
  const isClockRunning =
    timeLimit !== undefined && hasClock && verdict.state !== "won" && verdict.state !== "timeUp";
  const secondsLeft =
    timeLimit !== undefined && hasClock ? Math.max(0, timeLimit - elapsed) : undefined;
  const progressData = { completedGameLevels: won, openedHints };

  useEffect(() => {
    let isCurrent = true;
    loadGame(island)
      .then((create) => {
        if (isCurrent) setGame(create(words));
      })
      .catch((error: unknown) => {
        console.error(error);
        if (isCurrent) setFailed(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [island, words]);

  // The stage is mounted for each stage and round. A timed stage always starts from its broken
  // page: a draft would let a reload stop the clock.
  useEffect(() => {
    const element = target.current;
    if (!game || stage === undefined || !element) return;
    const key = draftKey(gameLevelId(island, stage));
    if (game.stages.at(stage - 1)?.timeLimit !== undefined) {
      useDraftStore.getState().clearDraft(key);
    }
    startedAt.current = performance.now();
    const context: MountContext = {
      stage,
      locale,
      messages: {
        Game: messages.Game,
        Blocks: messages.Blocks,
        Lesson: messages.Lesson,
        Sandbox: messages.Sandbox,
      },
      onChange: () => {
        setVerdict((current) => (current.state === "wrong" ? idle : current));
      },
      onProgress: setProgress,
      onCheck: () => {
        check.current();
      },
    };
    game.mount(element, context);

    return () => {
      game.unmount();
    };
  }, [game, stage, round, island, locale, messages]);

  // The boss's clock: a tick a quarter of a second, and the end when it reaches 0.
  useEffect(() => {
    if (!isClockRunning) return;
    const limit = timeLimit;
    const timer = setInterval(() => {
      const spent = (performance.now() - startedAt.current) / 1000;
      const left = limit - spent;
      setElapsed(spent);
      const announced = ANNOUNCED_SECONDS.find((mark) => left <= mark && left > mark - 0.25);
      if (announced !== undefined) setAnnouncement(t("secondsLeft", { seconds: announced }));
      if (left <= 0) setVerdict({ state: "timeUp" });
    }, 250);

    return () => {
      clearInterval(timer);
    };
  }, [isClockRunning, timeLimit, t]);

  const runCheck = useCallback(async () => {
    if (!game || stage === undefined) return;
    setVerdict({ state: "checking" });
    try {
      const result = await game.evaluate();
      if (!result.isSolved) {
        setVerdict({ state: "wrong", problems: result.problems });
        return;
      }
      const state = useProgressStore.getState();
      const isFirst = !Object.hasOwn(state.completedGameLevels, levelId);
      const xp = isFirst ? stageReward(state, island, stage) : 0;
      if (isFirst) winGameLevel(levelId);
      celebrate();
      setVerdict({ state: "won", xp, isFirst });
    } catch (error) {
      console.error(error);
      setVerdict({ state: "wrong", problems: [t("checkFailed")] });
    }
  }, [game, stage, levelId, island, winGameLevel, t]);

  useEffect(() => {
    check.current = () => {
      if (verdict.state !== "timeUp" && verdict.state !== "checking") void runCheck();
    };
  }, [runCheck, verdict.state]);

  const goTo = (next: number) => {
    setChosen(next);
    setRound((value) => value + 1);
    setVerdict(idle);
    setProgress(undefined);
    setHintsOpen(0);
    setElapsed(0);
    setAnnouncement("");
    window.history.replaceState(null, "", `${window.location.pathname}?stage=${String(next)}`);
    document.getElementById("stage-title")?.focus();
  };

  const startOver = () => {
    if (stage === undefined) return;
    useDraftStore.getState().clearDraft(draftKey(levelId));
    setRound((value) => value + 1);
    setVerdict(idle);
    setElapsed(0);
    setAnnouncement("");
  };

  if (hasFailed) {
    return (
      <p role="alert" className={cn(cardVariants(), "font-medium")}>
        {t("failed")}
      </p>
    );
  }

  const isReady = game !== undefined && stage !== undefined;
  const isBoss = stage === BOSS_LEVEL;
  const nextStage = stage !== undefined && stage < GAME_LEVELS ? stage + 1 : undefined;

  return (
    <div className="flex flex-col gap-4" aria-busy={!isReady}>
      {isReady ? (
        <GameHud
          stages={GAME_LEVELS}
          stage={stage}
          won={(number) => Object.hasOwn(won, gameLevelId(island, number))}
          onStage={goTo}
          reward={stageReward(progressData, island, stage)}
          isWon={isWon}
          secondsLeft={secondsLeft}
          progress={progress}
        />
      ) : (
        <Skeleton aria-hidden="true" className="h-[4.75rem] rounded-3xl" />
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
        <section
          aria-labelledby="stage-title"
          className={cn(cardVariants(), "order-1 lg:col-start-2 lg:row-start-1")}
        >
          <StageBriefing words={stageWords} stage={stage ?? 1}>
            {isReady && timeLimit !== undefined && (
              <ChoiceRow className="self-start">
                <input
                  type="checkbox"
                  checked={!hasClock}
                  onChange={(event) => {
                    setClock(!event.target.checked);
                  }}
                  aria-describedby="clock-hint"
                  className={choiceInput}
                />
                {t("noClock")}
              </ChoiceRow>
            )}
            {isReady && timeLimit !== undefined && (
              <p id="clock-hint" className="text-sm text-muted-foreground">
                {t("noClockHint")}
              </p>
            )}
          </StageBriefing>
        </section>
        <div className="order-2 min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {!isReady && picture}
          <div ref={target} data-testid="game-stage" data-stage={stage} className="min-w-0" />
        </div>
        <section
          aria-label={t("checkRegion")}
          className={cn(
            cardVariants(),
            "order-3 flex flex-col gap-4 lg:col-start-2 lg:row-start-2",
          )}
        >
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="touch"
              disabled={!isReady || verdict.state === "checking" || verdict.state === "timeUp"}
              onClick={() => {
                check.current();
              }}
            >
              {verdict.state === "checking" ? t("checking") : t("check")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="touch"
              disabled={!isReady}
              onClick={startOver}
            >
              <RotateCcw aria-hidden="true" />
              {t("startOver")}
            </Button>
          </div>
          <div
            role="status"
            data-testid="game-verdict"
            className="flex flex-col gap-3 empty:hidden"
          >
            {verdict.state === "wrong" && (
              <>
                <p className="font-medium">{t("notYet")}</p>
                <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
                  {verdict.problems.map((problem) => (
                    <li key={problem}>
                      <RichText text={problem} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {verdict.state === "won" && (
              <div className="pop-in flex flex-col gap-3 rounded-2xl border border-success/50 bg-success/10 p-4 sm:p-5">
                <p className="flex items-center gap-2 font-medium">
                  {isBoss ? (
                    <Crown aria-hidden="true" className="icon-pop size-6 text-warning" />
                  ) : (
                    <PartyPopper aria-hidden="true" className="icon-pop size-6 text-success" />
                  )}
                  {isBoss
                    ? t("bossBeaten", { boss: bossName })
                    : t("stageWon", { number: stage ?? 1 })}
                </p>
                <p className="text-sm">
                  {verdict.isFirst ? t("xpWon", { xp: verdict.xp }) : t("xpAlready")}
                </p>
                {nextStage !== undefined ? (
                  <Button
                    type="button"
                    size="touch"
                    className="self-start"
                    onClick={() => {
                      goTo(nextStage);
                    }}
                  >
                    {nextStage === BOSS_LEVEL ? t("toBoss") : t("nextStage")}
                  </Button>
                ) : (
                  <Link
                    href="/game"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "touch" }),
                      "self-start",
                    )}
                  >
                    {t("backToIslands")}
                  </Link>
                )}
              </div>
            )}
          </div>
          {isReady && (
            <HintLadder
              key={`${String(stage)}-${String(round)}`}
              hints={[1, 2, 3].map((level) => game.hint(stage, level))}
              open={hintsOpen}
              price={hintPrice(progressData, island, stage, 3)}
              onOpen={() => {
                setHintsOpen((open) => open + 1);
              }}
              onPay={() => {
                openLastHint(levelId, stageHintId(island, stage));
              }}
            />
          )}
          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>
        </section>
      </div>
      {verdict.state === "timeUp" && (
        <GameDialog labelledBy="time-up-title" onCancel={startOver}>
          <h2 id="time-up-title" className="text-xl">
            {t("timeUp")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("timeUpText")}</p>
          <Button type="button" size="touch" className="self-start" autoFocus onClick={startOver}>
            {t("tryAgain")}
          </Button>
        </GameDialog>
      )}
    </div>
  );
}

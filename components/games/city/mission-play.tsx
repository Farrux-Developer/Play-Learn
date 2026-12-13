"use client";

import { Bug, Crown, MousePointerClick, PartyPopper, Play, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { HintLadder } from "@/components/challenge/hint-ladder";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { CityView } from "@/components/games/city/city-view";
import { Checklist } from "@/components/games/checklist";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionBriefing } from "@/components/games/mission-briefing";
import { CodeEditor } from "@/components/lesson/code-editor";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { Button, buttonVariants } from "@/components/ui/button";
import type { CityMission, CityMissionWords } from "@/content/city-schema";
import { useGuideNews } from "@/hooks/use-guide-news";
import { Link } from "@/i18n/navigation";
import { ATTACKS, levelAt, secondsToNext } from "@/lib/games/city/chaos";
import { hoodOfCity } from "@/lib/games/city/hood";
import { measureForRules } from "@/lib/games/city/measure";
import { type CityModel, cityOf } from "@/lib/games/city/model";
import { NARROW_WIDTH, PLOT_WIDTH } from "@/lib/games/city/plot";
import { judge, viewKey } from "@/lib/games/city/rules";
import type { CitySnapshot } from "@/lib/games/city/snapshot";
import { preloadCompiler, runCityCode } from "@/lib/sandbox/client";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

type Part = "html" | "css" | "javascript" | "jsx";

// Where a mission keeps what the learner typed, one key per language.
export function cityDraftKey(missionId: string, part: Part): string {
  return `city:${missionId}:${part}`;
}

// The parts of a mission the learner may change.
export function editedParts(mission: CityMission): Part[] {
  return mission.kind === "page" ? [...mission.edits] : [mission.language];
}

type Verdict =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "wrong" }
  | { state: "won" }
  | { state: "stopped"; message: string };

type Target = { selector: string; nth: number };

const MEASURE_DELAY_MS = 200;

type MissionPlayProps = {
  mission: CityMission;
  words: CityMissionWords;
  // "Mission 3 · Ruins".
  label: string;
  hasEffects: boolean;
  onWon: () => void;
  // The next mission's index, unless this is the last.
  next: number | undefined;
  onPick: (index: number) => void;
  onStartOver: () => void;
};

// One mission in play: the city on the left, the briefing and the editor on the right. HTML and CSS
// are measured as the learner types and the checklist ticks; JavaScript runs only on "Run" and
// "Check", in the sandbox's worker.
export function MissionPlay({
  mission,
  words,
  label,
  hasEffects,
  onWon,
  next,
  onPick,
  onStartOver,
}: MissionPlayProps) {
  const t = useTranslations("Game.city");
  const tSandbox = useTranslations("Sandbox");
  const messages = useMemo(() => sandboxMessages(tSandbox), [tSandbox]);
  const drafts = useDraftStore((state) => state.drafts);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const [measured, setMeasured] = useState<Map<string, CitySnapshot>>();
  const [verdict, setVerdict] = useState<Verdict>({ state: "idle" });
  const [hintsOpen, setHintsOpen] = useState(0);
  const [orbit, setOrbit] = useState(0);
  const [width, setWidth] = useState(PLOT_WIDTH);
  // Code missions: the page after the last run, the clicks made since, and the tests' results.
  const [shownHtml, setShownHtml] = useState(mission.kind === "code" ? mission.page.html : "");
  const [clicks, setClicks] = useState<Target[]>([]);
  const [tested, setTested] = useState<boolean[]>();
  const [isRunning, setRunning] = useState(false);
  const [hasRun, setRun] = useState(false);
  // The boss: seconds of the fight, and whether the learner paused it.
  const [elapsed, setElapsed] = useState(0);
  const [isPaused, setPaused] = useState(false);
  const isWon = verdict.state === "won";
  useGuideNews(words.hints, verdict.state, mission.kind === "page" && mission.isBoss === true);

  const partOf = (part: Part, starter: string) =>
    editedParts(mission).includes(part)
      ? (drafts[cityDraftKey(mission.id, part)] ?? starter)
      : starter;
  const html = mission.kind === "page" ? partOf("html", mission.starter.html) : shownHtml;
  const css = mission.kind === "page" ? partOf("css", mission.starter.css) : mission.page.css;
  const code = mission.kind === "code" ? partOf(mission.language, mission.starter) : "";
  const rules = useMemo(() => (mission.kind === "page" ? mission.rules : []), [mission]);
  const targets = useMemo<readonly Target[]>(
    () => (mission.kind === "code" ? mission.targets : []),
    [mission],
  );
  const targetSelectors = useMemo(() => targets.map((target) => target.selector), [targets]);
  const isBoss = mission.kind === "page" && mission.isBoss === true;
  const attack = isBoss ? levelAt(elapsed) : undefined;
  const shown =
    attack !== undefined
      ? viewKey({ attack })
      : mission.kind === "page" && mission.hasWidth === true
        ? viewKey({ width })
        : viewKey();

  // The city follows the page: measured a moment after the learner stops typing.
  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(() => {
      void measureForRules({ html, css }, rules, shown, targetSelectors).then((snapshots) => {
        if (isCurrent) setMeasured(snapshots);
      });
    }, MEASURE_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [html, css, rules, shown, targetSelectors]);

  // A code mission starts downloading the compiler at once: the first check would wait for it.
  useEffect(() => {
    if (mission.kind === "code") preloadCompiler(messages);
  }, [mission, messages]);

  // The Chaos Troll: one more attack every twenty seconds, until it is beaten or paused.
  useEffect(() => {
    if (!isBoss || isPaused || isWon) return;
    const timer = setInterval(() => {
      setElapsed((seconds) => seconds + 1);
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isBoss, isPaused, isWon]);

  const snapshot = measured?.get(shown);
  const model: CityModel | undefined = useMemo(
    () => (snapshot ? cityOf(snapshot) : undefined),
    [snapshot],
  );
  const targetKeys = targets.map(({ selector, nth }) => {
    const node = snapshot?.selected[selector]?.at(nth);
    return model?.buildings.find((building) => building.node === node)?.key ?? "";
  });
  const met: (boolean | undefined)[] =
    mission.kind === "page"
      ? measured
        ? judge(rules, measured)
        : rules.map(() => undefined)
      : (tested ?? mission.tests.map(() => undefined));
  const standing = model?.buildings.filter((building) => !building.falls).length ?? 0;
  const fallen = (model?.buildings.length ?? 0) - standing;
  const status =
    model === undefined
      ? ""
      : [t("status", { count: standing }), fallen > 0 ? t("fallen", { count: fallen }) : ""]
          .filter(Boolean)
          .join(" ");

  const win = useCallback(() => {
    onWon();
    setOrbit((value) => value + 1);
    setVerdict({ state: "won" });
  }, [onWon]);

  // Runs the learner's code once, clicks `after` in order, and shows the page it left.
  const run = useCallback(
    async (after: Target[]) => {
      if (mission.kind !== "code") return;
      setRunning(true);
      const outcome = await runCityCode(
        {
          source: code,
          language: mission.language,
          html: mission.page.html,
          tests: [],
          capture: after,
        },
        messages,
      );
      setRunning(false);
      setRun(true);
      if (outcome.error !== undefined || outcome.page === undefined) {
        setVerdict({ state: "stopped", message: outcome.error ?? t("checkFailed") });
        return;
      }
      setShownHtml(outcome.page);
      setVerdict((current) => (current.state === "stopped" ? { state: "idle" } : current));
    },
    [mission, code, messages, t],
  );

  const check = useCallback(async () => {
    setVerdict({ state: "checking" });
    try {
      if (mission.kind === "page") {
        const snapshots = await measureForRules({ html, css }, rules, shown, targetSelectors);
        setMeasured(snapshots);
        if (judge(rules, snapshots).every(Boolean)) win();
        else setVerdict({ state: "wrong" });
        return;
      }
      const [outcome] = await Promise.all([
        runCityCode(
          {
            source: code,
            language: mission.language,
            html: mission.page.html,
            tests: mission.tests,
          },
          messages,
        ),
        run(clicks),
      ]);
      setTested(mission.tests.map((_, index) => outcome.results.at(index)?.passed ?? false));
      if (outcome.error !== undefined) setVerdict({ state: "stopped", message: outcome.error });
      else if (outcome.passed) win();
      else setVerdict({ state: "wrong" });
    } catch (error) {
      console.error(error);
      setVerdict({ state: "stopped", message: t("checkFailed") });
    }
  }, [mission, html, css, rules, shown, targetSelectors, code, clicks, messages, run, win, t]);

  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  }, [check]);

  const change = (part: Part, value: string) => {
    saveDraft(cityDraftKey(mission.id, part), value);
    if (mission.kind === "code") {
      setClicks([]);
      setTested(undefined);
    }
    setVerdict((current) =>
      current.state === "wrong" || current.state === "stopped" ? { state: "idle" } : current,
    );
  };

  const clickTarget = (index: number) => {
    const target = targets.at(index);
    if (!target || isRunning) return;
    const after = [...clicks, target];
    setClicks(after);
    void run(after);
  };

  const fixed: { part: Part; text: string }[] =
    mission.kind === "page"
      ? (["html", "css"] as const)
          .filter((part) => !mission.edits.includes(part))
          .map((part) => ({ part, text: mission.starter[part] }))
      : [
          { part: "html", text: mission.page.html },
          { part: "css", text: mission.page.css },
        ];
  const isBusy = verdict.state === "checking" || isRunning;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:grid-rows-[auto_1fr]">
      <section
        aria-labelledby="mission-title"
        className={cn(cardVariants(), "order-1 lg:col-start-2 lg:row-start-1")}
      >
        <MissionBriefing
          words={words}
          label={label}
          badge={mission.isBug === true ? { text: t("bug"), icon: Bug } : undefined}
        />
      </section>

      <div className="order-2 min-w-0 lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <CityView
          model={model}
          hasEffects={hasEffects}
          orbit={orbit}
          targets={targetKeys}
          onTarget={clickTarget}
          troll={attack}
          status={status}
        >
          {mission.kind === "page" && mission.hasWidth === true && (
            <div className="flex flex-col gap-1">
              <label htmlFor="city-width" className="flex justify-between text-sm font-medium">
                {t("width")}
                <span className="font-mono tabular-nums">{t("widthValue", { px: width })}</span>
              </label>
              <input
                id="city-width"
                type="range"
                min={NARROW_WIDTH}
                max={PLOT_WIDTH}
                step={10}
                value={width}
                onChange={(event) => {
                  setWidth(Number(event.target.value));
                }}
                className="h-11 w-full accent-primary"
              />
            </div>
          )}
          {attack !== undefined && (
            <div className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-2")}>
              <p className="flex items-center gap-2 text-sm font-medium" data-testid="troll-state">
                <Crown aria-hidden="true" className="size-4 text-warning" />
                {attack === 0
                  ? t("troll.calm")
                  : t("troll.strike", { attack: t(`troll.attacks.${ATTACKS[attack - 1]}`) })}
              </p>
              {!isWon && !isPaused && (
                <p className="text-sm text-muted-foreground tabular-nums">
                  {t("troll.next", { seconds: secondsToNext(elapsed) })}
                </p>
              )}
              <ChoiceRow className="self-start">
                <input
                  type="checkbox"
                  checked={isPaused}
                  onChange={(event) => {
                    setPaused(event.target.checked);
                  }}
                  aria-describedby="troll-pause-hint"
                  className={choiceInput}
                />
                {t("troll.pause")}
              </ChoiceRow>
              <p id="troll-pause-hint" className="text-xs text-muted-foreground">
                {t("troll.pauseHint")}
              </p>
              <p className="sr-only" aria-live="polite">
                {attack
                  ? t("troll.strike", { attack: t(`troll.attacks.${ATTACKS[attack - 1]}`) })
                  : ""}
              </p>
            </div>
          )}
          {mission.kind === "code" && targets.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">{t("targets")}</p>
              <div className="flex flex-wrap gap-2">
                {targets.map((target, index) => (
                  <Button
                    key={`${target.selector}-${String(target.nth)}`}
                    type="button"
                    variant="outline"
                    size="touch"
                    disabled={isRunning}
                    onClick={() => {
                      clickTarget(index);
                    }}
                  >
                    <MousePointerClick aria-hidden="true" />
                    {words.targets?.at(index) ?? target.selector}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {mission.kind === "code" && !hasRun && (
            <p className="text-sm text-muted-foreground">{t("notRun")}</p>
          )}
        </CityView>
      </div>

      <section
        aria-label={t("workLabel")}
        className={cn(cardVariants(), "order-3 flex flex-col gap-4 lg:col-start-2 lg:row-start-2")}
      >
        {editedParts(mission).map((part) => (
          <CodeEditor
            key={part}
            id={`city-editor-${part}`}
            label={t("editorLabel", { language: t(`languages.${part}`) })}
            value={part === "html" ? html : part === "css" ? css : code}
            onChange={(value) => {
              change(part, value);
            }}
            onRun={() => {
              void checkRef.current();
            }}
          />
        ))}
        {fixed.map(({ part, text }) => (
          <details key={part} className="rounded-tile border p-3 text-sm">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium">
              {t("fixedLabel", { language: t(`languages.${part}`) })}
            </summary>
            <pre className="mt-2 overflow-x-auto rounded-sm bg-muted p-3 font-mono text-xs leading-5">
              <code>{text}</code>
            </pre>
          </details>
        ))}
        <CodeHood
          isAround
          code={hoodOfCity(mission.kind === "page" ? { html, css } : { ...mission.page, code })}
        />
        <Checklist checks={words.checks} met={met} testId="city-checklist" />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="touch"
            disabled={isBusy}
            onClick={() => {
              void check();
            }}
          >
            {verdict.state === "checking" ? t("checking") : t("check")}
          </Button>
          {mission.kind === "code" && (
            <Button
              type="button"
              variant="outline"
              size="touch"
              disabled={isBusy}
              onClick={() => {
                setClicks([]);
                void run([]);
              }}
            >
              <Play aria-hidden="true" />
              {isRunning ? t("running") : t("run")}
            </Button>
          )}
          <Button type="button" variant="outline" size="touch" onClick={onStartOver}>
            <RotateCcw aria-hidden="true" />
            {t("startOver")}
          </Button>
        </div>
        <div
          role="status"
          data-testid="city-verdict"
          data-state={verdict.state}
          className="flex flex-col gap-3 empty:hidden"
        >
          {verdict.state === "wrong" && <p className="font-medium">{t("notYet")}</p>}
          {verdict.state === "stopped" && (
            <p className="font-medium">{t("stopped", { message: verdict.message })}</p>
          )}
          {isWon && (
            <div className="appear flex flex-col gap-3 rounded-tile border border-success/50 bg-success/10 p-4 sm:p-5">
              <p className="flex items-center gap-2 font-medium">
                {mission.world === "boss" ? (
                  <Crown aria-hidden="true" className="size-6 text-warning" />
                ) : (
                  <PartyPopper aria-hidden="true" className="size-6 text-success" />
                )}
                {mission.world === "boss" ? t("bossWon") : t("won", { title: words.title })}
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

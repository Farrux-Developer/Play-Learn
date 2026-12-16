"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useMemo, useState } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { PlacementGrid, usePlacement } from "@/components/games/workshop/placement-grid";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import { GameEditor } from "@/components/games/game-editor";
import { RichLine } from "@/components/lesson/rich-text";
import { Button } from "@/components/ui/button";
import {
  type BossMission,
  NAME_MAX_LENGTH,
  type WorkshopMissionWords,
  sceneryGroups,
} from "@/content/workshop-schema";
import { rulesOf } from "@/lib/games/workshop/check";
import {
  DRAW_MS,
  FRAME_BASE_MS,
  GC_PAUSE_MS,
  WAVES,
  drawCalls,
  waveAt,
  waveOf,
} from "@/lib/games/workshop/cost";
import { deckLevel, draftLevel, sceneryOf } from "@/lib/games/workshop/deck";
import {
  type BossDraft,
  packScript,
  parseBoss,
  settingsOfStations,
  workshopDraftKey,
} from "@/lib/games/workshop/draft";
import { pilot, reachedGoal, replay, simulate } from "@/lib/games/workshop/engine";
import { hoodOfGame } from "@/lib/games/workshop/hood";
import { type PublishedGame, hashOf, problemOf } from "@/lib/games/workshop/share";
import { deckShow, replayOf } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";
import { useWorkshopStore } from "@/store/workshop-store";

// As many pieces as a link can carry with ease.
const MOST_PIECES = 120;
// A frame longer than this shows as a stutter.
const SMOOTH_MS = 1000 / 60;

// The link to a published game, and the button that copies it.
function ShareLink({ link }: { link: string }) {
  const t = useTranslations("Game.workshop.publish");
  const id = useId();
  const [told, setTold] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {t("link")}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          readOnly
          value={link}
          onFocus={(event) => {
            event.currentTarget.select();
          }}
          className="min-h-11 min-w-0 flex-1 rounded-sm border bg-background px-3 text-base sm:text-sm"
        />
        <Button
          type="button"
          variant="outline"
          size="touch"
          onClick={() => {
            navigator.clipboard.writeText(link).then(
              () => {
                setTold(t("copied"));
              },
              () => {
                setTold(t("copyFailed"));
              },
            );
          }}
        >
          {t("copy")}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">{t("private")}</p>
      <p role="status" className="text-sm">
        {told}
      </p>
    </div>
  );
}

// workshop-time-boss. The learner builds a game on the deck, plays it to the flag and publishes it
// into a link; then the Lag attacks it in waves, the game stutters, and a pool of shots and one draw
// call per group make it smooth again. There is no clock to lose against.
export function BossPlay({
  mission,
  words,
  context,
}: {
  mission: BossMission;
  words: WorkshopMissionWords;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.workshop");
  const { number } = useWorkshopWords();
  const key = workshopDraftKey(mission.id);
  const nameId = useId();
  const drafts = useDraftStore((state) => state.drafts);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const done = useWorkshopStore((state) => state.done);
  const draft = useMemo(() => parseBoss(mission, drafts[key]), [mission, drafts, key]);
  const { pieces, start, flag, isOwn, source, instanced, script } = draft;
  const settings = useMemo(
    () => settingsOfStations((id) => Object.hasOwn(done, id), drafts, isOwn),
    [done, drafts, isOwn],
  );
  const rules = useMemo(() => rulesOf(mission.rules, settings), [mission, settings]);
  const level = useMemo(
    () => (start && flag ? deckLevel({ pieces, start, flag }) : null),
    [pieces, start, flag],
  );
  const { verdict, checked, circle, run, measure, refuse, forget, judge } = useWorkshopCheck(
    mission,
    context,
  );
  const { met, notes, problems } = judge(checked);
  const [published, setPublished] = useState<{ name: string; link: string }>();
  const [note, setNote] = useState("");
  // When the Lag's attack began, and how long it has lasted.
  const [attack, setAttack] = useState<{ since: number; seconds: number }>();

  useEffect(() => {
    if (!attack) return;
    const timer = setInterval(() => {
      setAttack({ ...attack, seconds: (performance.now() - attack.since) / 1000 });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [attack]);

  const show = useMemo(
    () =>
      level
        ? deckShow(level, script ? { actors: [replayOf(level, rules, script)] } : {})
        : deckShow(draftLevel(pieces, start)),
    [level, rules, script, pieces, start],
  );
  const isBeaten = useMemo(
    () =>
      level !== null &&
      script !== null &&
      reachedGoal(level, simulate(level, rules, replay(script), { maxSeconds: 120 })),
    [level, rules, script],
  );
  const playable = useMemo(() => (level ? { level, rules } : undefined), [level, rules]);

  const isWon = verdict.state === "won";
  const wave = attack ? waveAt(attack.seconds) : 0;
  const draws = drawCalls(
    { ...sceneryOf(pieces, Math.max(1, wave)), projectiles: waveOf(wave).projectiles },
    instanced,
  );
  // The garbage collector stops the game until the check has seen a pool that reuses its shots.
  const isPooled = checked?.measured.attack?.afterWarmup === 0;
  const frameMs = FRAME_BASE_MS + DRAW_MS * draws + (isPooled ? 0 : GC_PAUSE_MS);
  const isSmooth = frameMs <= SMOOTH_MS;

  const save = (change: Partial<BossDraft>) => {
    const next = { ...draft, ...change };
    saveDraft(key, JSON.stringify({ ...next, script: packScript(next.script) }));
    forget();
  };
  const build = (change: Partial<BossDraft>) => {
    // Another game: the run recorded in the old one is no proof of it.
    save({ script: null, ...change });
    setPublished(undefined);
    setNote("");
  };
  const placement = usePlacement({
    columns: mission.deck.columns,
    rows: mission.deck.rows,
    tools: ["platform", "start", "flag", ...mission.palette.filter((kind) => kind !== "platform")],
    limit: MOST_PIECES,
    placed: { pieces, start, flag },
    onPlaced: (placed) => {
      build({ pieces: placed.pieces, start: placed.start, flag: placed.flag });
    },
  });
  const requestOf = (game: PublishedGame) =>
    ({
      kind: "boss",
      mission,
      draft: {
        source,
        instanced,
        game: {
          deck: { pieces: game.pieces, start: game.start, flag: game.flag },
          settings: game.settings,
          script,
        },
      },
    }) as const;
  const gameNow = (): PublishedGame | undefined =>
    level && start && flag
      ? { name: draft.name.trim() || t("name"), settings, pieces, start, flag }
      : undefined;

  const publish = async () => {
    const game = gameNow();
    setPublished(undefined);
    if (!game) {
      setNote(t("publish.noStart"));

      return;
    }
    const problem = problemOf(game);
    const hash = hashOf(game);
    if (problem || hash === null) {
      setNote(t(`publish.problems.${problem ?? "tooLong"}`));

      return;
    }
    setNote("");
    // The learner's own run is proof enough; without one the worker looks for a way.
    if (!isBeaten) {
      const result = await measure(requestOf(game));
      if (!result) return;
      if (result.measured.beatable !== true) {
        setNote(t("publish.notBeatable"));

        return;
      }
    }
    const { origin, pathname } = window.location;
    setPublished({ name: game.name, link: `${origin}${pathname}${hash}` });
    setNote(t("publish.published", { name: game.name }));
  };
  const check = () => {
    const game = gameNow();
    if (!game) {
      setNote(t("publish.noStart"));
      refuse();

      return;
    }
    void run(requestOf(game), source.trim());
  };

  return (
    <MissionFrame
      game="workshop"
      words={words}
      isBoss
      context={context}
      met={met}
      notes={notes}
      problems={level ? problems : note === "" ? [] : [note]}
      verdict={verdict}
      onCheck={check}
      hood={<CodeHood code={hoodOfGame(settings, pieces, start, flag)} />}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={placement.note}
          circle={circle}
          playable={playable}
          pieces={pieces}
          editor={attack ? undefined : placement.editor}
          lag={attack ? { shots: waveOf(wave).projectiles, isBeaten: isWon } : undefined}
          hold={attack && !isWon && !isSmooth ? frameMs / 1000 : 0}
          onRun={(result, isReached) => {
            if (!isReached) return;
            save({ script: result.script });
            setNote(t("play.recorded", { seconds: Math.round(result.ticks / 6) / 10 }));
          }}
        >
          {attack && (
            <p role="status" data-testid="lag" className="text-sm font-medium">
              {t("lag.wave", { wave, waves: WAVES })}
              {" · "}
              {isSmooth ? t("lag.smooth") : t("lag.stutter", { ms: Math.round(frameMs) })}
            </p>
          )}
        </StageView>
      }
    >
      <section aria-label={t("deck.title")} className="flex min-w-0 flex-col gap-4">
        <h3 className="text-base font-medium">{t("deck.title")}</h3>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="touch"
            onClick={() => {
              const { sample } = mission;
              const ready = deckLevel(sample);
              const earth = rulesOf(
                mission.rules,
                settingsOfStations(() => false, {}, false),
              );
              build({
                pieces: sample.pieces,
                start: sample.start,
                flag: sample.flag,
                isOwn: false,
                script: ready && simulate(ready, earth, pilot(sample.pilot)).script,
              });
            }}
          >
            {t("deck.example")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="touch"
            disabled={pieces.length === 0 && !start && !flag}
            onClick={() => {
              build({ pieces: [], start: undefined, flag: undefined });
            }}
          >
            {t("deck.clear")}
          </Button>
        </div>
        <PlacementGrid placement={placement} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("deck.rules")}</legend>
          {([true, false] as const).map((own) => (
            <ChoiceRow key={String(own)}>
              <input
                type="radio"
                name="workshop-rules"
                className={choiceInput}
                checked={isOwn === own}
                onChange={() => {
                  build({ isOwn: own });
                }}
              />
              {own ? t("deck.own") : t("deck.earth")}
            </ChoiceRow>
          ))}
          <p className="text-sm text-muted-foreground">{t("publish.settingsFrom")}</p>
        </fieldset>
        <div className="flex flex-col gap-2">
          <label htmlFor={nameId} className="text-sm font-medium">
            {t("publish.name")}
          </label>
          <input
            id={nameId}
            value={draft.name}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            onChange={(event) => {
              save({ name: event.currentTarget.value });
              setPublished(undefined);
            }}
            className="min-h-11 rounded-sm border bg-background px-3 text-base sm:text-sm"
          />
          <p className="text-sm text-muted-foreground">
            {t("publish.nameLimit", { max: NAME_MAX_LENGTH })}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="touch"
          className="self-start"
          disabled={verdict.state === "checking"}
          onClick={() => void publish()}
        >
          {t("publish.publish")}
        </Button>
        <p role="status" data-testid="publish-note" className="text-sm">
          {note}
        </p>
        {published && <ShareLink link={published.link} />}
      </section>
      <section aria-label={t("lag.name")} className="flex min-w-0 flex-col gap-4">
        <h3 className="text-base font-medium">{t("lag.name")}</h3>
        <p className="text-sm text-muted-foreground">{t("lag.about")}</p>
        <Button
          type="button"
          variant="outline"
          size="touch"
          className="self-start"
          aria-pressed={attack !== undefined}
          onClick={() => {
            setAttack(attack ? undefined : { since: performance.now(), seconds: 0 });
          }}
        >
          {attack ? t("lag.stop") : t("lag.start")}
        </Button>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{t("lag.groupsTitle")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {sceneryGroups.map((group) => (
              <ChoiceRow key={group}>
                <input
                  type="checkbox"
                  className={choiceInput}
                  checked={instanced.includes(group)}
                  onChange={(event) => {
                    save({
                      instanced: event.currentTarget.checked
                        ? [...instanced, group]
                        : instanced.filter((known) => known !== group),
                    });
                  }}
                />
                {t("lag.instanced", { group: t(`lag.groups.${group}`) })}
              </ChoiceRow>
            ))}
          </div>
          <p className="text-sm tabular-nums">
            {t("debug.drawCalls", { count: draws })} ·{" "}
            {t("debug.frameTime", { ms: number(frameMs, 1) })}
          </p>
        </fieldset>
        <details className="rounded-tile border" open>
          <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">
            {t("apiTitle")}
          </summary>
          <p className="border-t p-3 text-sm leading-6 text-muted-foreground">
            <RichLine text={t("api.createPool")} />
          </p>
        </details>
        <GameEditor
          id="workshop-code"
          label={t("editor")}
          fileName="pool.ts"
          value={source}
          onChange={(value) => {
            save({ source: value });
          }}
          onRun={check}
          task={{ starter: mission.starter.source, solution: mission.solution.source }}
        />
      </section>
    </MissionFrame>
  );
}

"use client";

import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SliderRow } from "@/components/games/mission/slider-row";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import { GameEditor } from "@/components/games/game-editor";
import { RichLine } from "@/components/lesson/rich-text";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import {
  KNOB_VALUES,
  type ShaderMission,
  type WorkshopMissionWords,
} from "@/content/workshop-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import { parseShader, workshopDraftKey } from "@/lib/games/workshop/draft";
import { hoodOfShader } from "@/lib/games/workshop/hood";
import { type PortalFilm, contrastAt, paintFilm, patternOf } from "@/lib/games/workshop/shade";
import { shaderShow } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";

const FRAME_MS = 87;
// How long the learner's typing must rest before the portal is painted again.
const REST_MS = 600;

// A film of the portal, playing.
function FilmCanvas({ film, label }: { film: PortalFilm | undefined; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const context = ref.current?.getContext("2d");
    if (!film || !context) return;
    const { size, count, pixels } = film;
    let frame = 0;
    const draw = () => {
      const long = size * size * 4;
      context.putImageData(
        new ImageData(new Uint8ClampedArray(pixels.slice(frame * long, (frame + 1) * long)), size),
        0,
        0,
      );
      frame = (frame + 1) % count;
    };
    draw();
    if (isStill) return;
    const timer = setInterval(draw, FRAME_MS);

    return () => {
      clearInterval(timer);
    };
  }, [film, isStill]);

  return (
    <figure className="flex flex-1 flex-col items-center gap-1">
      {/* Row 0 of a film is its bottom, as v grows upwards. */}
      <canvas
        ref={ref}
        width={film?.size ?? 48}
        height={film?.size ?? 48}
        aria-hidden="true"
        className="aspect-square w-full max-w-40 -scale-y-100 rounded-sm border bg-muted"
      />
      <figcaption className="text-sm">{label}</figcaption>
    </figure>
  );
}

// workshop-shader: one function paints every point of the portal. A worker paints it a moment after
// the learner stops typing, beside the target, and the portal in the scene shows the same.
export function ShaderPlay({
  mission,
  words,
  context,
}: {
  mission: ShaderMission;
  words: WorkshopMissionWords;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.workshop");
  const tSandbox = useTranslations("Sandbox");
  const { knobValue, number } = useWorkshopWords();
  const key = workshopDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const draft = useMemo(() => parseShader(mission, saved), [mission, saved]);
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(mission, context);
  const { met, notes, problems } = judge(checked);
  const show = useMemo(() => shaderShow(), []);
  const target = useMemo(() => paintFilm(patternOf(mission.pattern)), [mission]);
  const [film, setFilm] = useState<PortalFilm>();
  const { source, light } = draft;
  const messages = useRef(sandboxMessages(tSandbox));
  const lights = KNOB_VALUES.light;

  useEffect(() => {
    let isGone = false;
    const timer = setTimeout(() => {
      void import("@/lib/games/workshop/runner")
        .then(({ paintPortal }) => paintPortal(source, messages.current))
        .then((painted) => {
          if (!isGone && painted) setFilm(painted);
        });
    }, REST_MS);

    return () => {
      isGone = true;
      clearTimeout(timer);
    };
  }, [source]);

  const save = (next: ShaderMission["starter"]) => {
    saveDraft(key, JSON.stringify(next));
    forget();
  };
  const check = () => void run({ kind: "shader", mission, draft }, source.trim());

  return (
    <MissionFrame
      game="workshop"
      words={words}
      isBoss={false}
      context={context}
      met={met}
      notes={notes}
      problems={problems}
      verdict={verdict}
      onCheck={check}
      hood={<CodeHood isAround code={hoodOfShader(light)} />}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={t("measured.contrast", { ratio: number(contrastAt(light), 1) })}
          circle={circle}
          film={film}
          light={light}
        />
      }
    >
      <section
        aria-label={t("portal.title")}
        className="flex gap-4 rounded-tile border bg-background p-3"
      >
        <FilmCanvas film={target} label={t("portal.target")} />
        <FilmCanvas film={film} label={t("portal.yours")} />
      </section>
      <SliderRow
        label={t("knobs.light")}
        value={Math.max(0, lights.indexOf(light))}
        text={knobValue("light", light)}
        min={0}
        max={lights.length - 1}
        step={1}
        onChange={(index) => {
          save({ ...draft, light: lights[index] ?? light });
        }}
      />
      <details className="rounded-tile border" open>
        <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">
          {t("apiTitle")}
        </summary>
        <p className="border-t p-3 text-sm leading-6 text-muted-foreground">
          <RichLine text={t("api.fragment")} />
        </p>
      </details>
      <GameEditor
        id="workshop-code"
        label={t("editor")}
        fileName="portal.ts"
        value={source}
        onChange={(value) => {
          save({ ...draft, source: value });
        }}
        onRun={check}
        task={{ starter: mission.starter.source, solution: mission.solution.source }}
      />
    </MissionFrame>
  );
}

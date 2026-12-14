"use client";

import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { Button } from "@/components/ui/button";
import type { OrderMission, PipelineStage, WorkshopMissionWords } from "@/content/workshop-schema";
import { checkOrder } from "@/lib/games/workshop/check";
import { parseOrder, workshopDraftKey } from "@/lib/games/workshop/draft";
import { hoodOfOrder } from "@/lib/games/workshop/hood";
import { orderShow } from "@/lib/games/workshop/view";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

function moved(order: readonly PipelineStage[], from: number, to: number) {
  const next = [...order];
  const block = next.splice(from, 1);
  next.splice(to, 0, ...block);

  return next;
}

// The four blocks of a tick, in the learner's order: moved by their buttons, or picked up with Enter
// and carried with the arrows. Every move is told.
function Blocks({
  order,
  onOrder,
}: {
  order: readonly PipelineStage[];
  onOrder: (order: readonly PipelineStage[]) => void;
}) {
  const t = useTranslations("Game.workshop.blocks");
  const [held, setHeld] = useState<{ block: PipelineStage; before: readonly PipelineStage[] }>();
  const [note, setNote] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const placeOf = (block: PipelineStage, among = order) => among.indexOf(block) + 1;

  const move = (block: PipelineStage, by: -1 | 1) => {
    const from = order.indexOf(block);
    const to = from + by;
    if (to < 0 || to >= order.length) return;
    const next = moved(order, from, to);
    onOrder(next);
    setNote(t("moved", { block: t(`names.${block}`), place: placeOf(block, next) }));
    // React moves the item, and the focus stays on the handle that is being used.
    requestAnimationFrame(() => {
      const active = list.current?.querySelector<HTMLElement>(`[data-handle="${block}"]`);
      if (document.activeElement === document.body) active?.focus();
    });
  };

  const onKey = (event: KeyboardEvent, block: PipelineStage) => {
    const name = t(`names.${block}`);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (held?.block === block) {
        setHeld(undefined);
        setNote(t("dropped", { block: name, place: placeOf(block) }));
      } else {
        setHeld({ block, before: order });
        setNote(t("picked", { block: name, place: placeOf(block) }));
      }
    } else if (held?.block === block && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      move(block, event.key === "ArrowUp" ? -1 : 1);
    } else if (held?.block === block && event.key === "Escape") {
      event.preventDefault();
      onOrder(held.before);
      setNote(t("cancelled", { block: name, place: placeOf(block, held.before) }));
      setHeld(undefined);
    }
  };

  return (
    <section aria-label={t("title")} className="flex flex-col gap-2">
      <h3 className="text-base font-medium">{t("title")}</h3>
      <ol ref={list} className="flex flex-col gap-2" data-testid="tick-blocks">
        {order.map((block, index) => {
          const name = t(`names.${block}`);
          const isHeld = held?.block === block;

          return (
            <li
              key={block}
              data-block={block}
              className={cn(
                "flex items-center gap-2 rounded-tile border bg-background p-2",
                isHeld && "border-wood bg-accent",
              )}
            >
              <span className="w-5 text-center text-sm text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-touch"
                data-handle={block}
                aria-label={t(isHeld ? "drop" : "pickUp", { block: name })}
                aria-pressed={isHeld}
                onKeyDown={(event) => {
                  onKey(event, block);
                }}
              >
                <GripVertical aria-hidden="true" />
              </Button>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{name}</span>
                <span className="block text-sm text-muted-foreground">{t(`about.${block}`)}</span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-touch"
                aria-label={t("moveUp", { block: name })}
                disabled={index === 0}
                onClick={() => {
                  move(block, -1);
                }}
              >
                <ChevronUp aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-touch"
                aria-label={t("moveDown", { block: name })}
                disabled={index === order.length - 1}
                onClick={() => {
                  move(block, 1);
                }}
              >
                <ChevronDown aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-muted-foreground">{t("keys")}</p>
      <p role="status" className="sr-only">
        {note}
      </p>
    </section>
  );
}

// workshop-loop-order: the tick's blocks in order, and what a key press and a fall look like by that
// order, slowed down so that a single wrong frame shows.
export function OrderPlay({
  mission,
  words,
  label,
  context,
}: {
  mission: OrderMission;
  words: WorkshopMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.workshop");
  const key = workshopDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const order = useMemo(() => parseOrder(mission, saved), [mission, saved]);
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(mission, context);
  const live = useMemo(() => checkOrder(mission, order), [mission, order]);
  const { met, notes } = judge(checked ?? live);
  const show = useMemo(() => orderShow(mission, order), [mission, order]);
  const hood = hoodOfOrder(order);

  return (
    <MissionFrame
      game="workshop"
      words={words}
      label={label}
      isBug={mission.isBug === true}
      isBoss={false}
      context={context}
      met={met}
      notes={notes}
      verdict={verdict}
      onCheck={() => void run({ kind: "order", mission, draft: order }, hood)}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={t("blocks.order", {
            order: order.map((block) => t(`blocks.names.${block}`)).join(" → "),
          })}
          circle={circle}
          names={[t("runners.press"), t("runners.fall")]}
        />
      }
    >
      <Blocks
        order={order}
        onOrder={(next) => {
          saveDraft(key, JSON.stringify(next));
          forget();
        }}
      />
      <CodeHood code={hood} />
    </MissionFrame>
  );
}

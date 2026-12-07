"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { BlocksBoard } from "@/components/challenge/blocks-board";
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import type { BlocksChallenge, Placement } from "@/content/world-schema";
import type { CheckOutcome } from "@/lib/sandbox/outcome";
import { isArrangementAccepted, settleDepths } from "@/lib/world/blocks";
import { sceneFromBlocks } from "@/lib/world/mappings";
import { useDraftStore } from "@/store/draft-store";
import { useWorldStore } from "@/store/world-store";

// The saved arrangement, if it still names blocks of this challenge.
function parseDraft(text: string | undefined, challenge: BlocksChallenge): Placement[] {
  if (text === undefined) return [];
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return [];
    const known = new Set(challenge.blocks.map((block) => block.id));
    const placements = value.filter(
      (item): item is Placement =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Placement).block === "string" &&
        known.has((item as Placement).block) &&
        Number.isInteger((item as Placement).depth),
    );

    return settleDepths(
      placements.filter(
        (item, index) => placements.findIndex((other) => other.block === item.block) === index,
      ),
    );
  } catch {
    return [];
  }
}

// The bridge of tags: blocks are put in order and nested, by dragging or with the keyboard. The
// scene follows every move, and the challenge is won once the bridge is one that counts.
export function BlocksChallengeBody({
  challenge,
  onSolve,
}: {
  challenge: BlocksChallenge;
  onSolve: () => void;
}) {
  const t = useTranslations("World.blocks");
  const key = `world:${challenge.id}`;
  const draft = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const layout = useWorldStore((state) => state.layout);
  const showScene = useWorldStore((state) => state.showScene);
  const isSolved = useWorldStore((state) => state.solved[challenge.id] === true);
  const arrangement = parseDraft(draft, challenge);
  const [outcome, setOutcome] = useState<CheckOutcome>();
  const [isHolding, setHolding] = useState(false);
  // A new board, after "Reset", forgets what it held and which block was selected.
  const [round, setRound] = useState(0);
  const isAccepted = isArrangementAccepted(arrangement, challenge);
  const onHoldingChange = useCallback((holding: boolean) => {
    setHolding(holding);
  }, []);

  // The scene shows every arrangement.
  const sceneKey = JSON.stringify(arrangement);
  useEffect(() => {
    const placed = JSON.parse(sceneKey) as Placement[];
    showScene(sceneFromBlocks(placed, challenge, layout));
  }, [sceneKey, challenge, layout, showScene]);

  useEffect(() => {
    if (!isHolding && isAccepted && !isSolved) onSolve();
  }, [isHolding, isAccepted, isSolved, onSolve]);

  return (
    <div className="flex flex-col gap-4">
      <BlocksBoard
        key={round}
        id={challenge.id}
        zone="bridge"
        blocks={challenge.blocks}
        arrangement={arrangement}
        onChange={(next) => {
          saveDraft(key, JSON.stringify(next));
        }}
        onHoldingChange={onHoldingChange}
      />
      <CheckButtons
        isChecking={false}
        onCheck={() => {
          setOutcome({
            passed: isAccepted,
            results: [
              {
                name: t("result"),
                passed: isAccepted,
                ...(isAccepted ? {} : { message: t("notYet") }),
              },
            ],
            logs: [],
          });
        }}
        onReset={() => {
          clearDraft(key);
          setRound((value) => value + 1);
          setOutcome(undefined);
        }}
      />
      <CheckResults outcome={outcome} />
    </div>
  );
}

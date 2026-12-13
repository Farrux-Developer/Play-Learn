"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SharedIsland, { type Spin } from "@/components/three/play/shared-island";
import type { SlideProps } from "@/components/tour/slide-props";
import { islandOrder } from "@/lib/game/islands";
import type { HallParts, PartState } from "@/lib/play/hall";
import type { HallShares } from "@/lib/play/town";

// The island of all four games grows from bare plots to a town with a balloon over it.
const STEPS = 12;
const STEP_MS = 480;

export default function IslandSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const [step, setStep] = useState(0);
  const spinRef = useRef<Spin>({ angle: -0.5, speed: 0, isHeld: false });
  const grown = isStill ? STEPS : step;

  useEffect(() => {
    if (!isShown) return;
    const timer = setInterval(() => {
      setStep((value) => Math.min(STEPS, value + 1));
    }, STEP_MS);

    return () => {
      clearInterval(timer);
    };
  }, [isShown]);

  const { parts, shares } = useMemo(() => {
    // Each game begins a step after the one before it.
    const shareOf = (index: number) =>
      Math.min(1, Math.max(0, (grown - index) / (STEPS - islandOrder.length + 1)));
    const stateOf = (share: number): PartState =>
      share >= 1 ? "raised" : share > 0 ? "begun" : "empty";

    return {
      shares: Object.fromEntries(
        islandOrder.map((id, index) => [id, shareOf(index)]),
      ) as HallShares,
      parts: Object.fromEntries(
        islandOrder.map((id, index) => [id, stateOf(shareOf(index))]),
      ) as HallParts,
    };
  }, [grown]);

  return (
    <SharedIsland
      parts={parts}
      shares={shares}
      hasTree={grown === STEPS}
      spinRef={spinRef}
      isActive={!isStill}
      isStill={isStill}
      onReady={onReady}
      onFail={onFail}
    />
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { WorkshopScene } from "@/components/three/workshop-scene";
import type { SlideProps } from "@/components/tour/slide-props";
import { workshopMissions } from "@/content/games/workshop";
import type { BossMission } from "@/content/workshop-schema";
import { rulesOf } from "@/lib/games/workshop/check";
import { deckLevel } from "@/lib/games/workshop/deck";
import { settingsOfStations } from "@/lib/games/workshop/draft";
import { pilot, simulate } from "@/lib/games/workshop/engine";
import { deckShow, lengthOfShow, newStageClock, replayOf } from "@/lib/games/workshop/view";

const mission = workshopMissions.find((one): one is BossMission => one.kind === "boss");
// The engine's own boxes show from this second on, as its Debug button would show them.
const DEBUG_AT = 5.2;

function makeShow() {
  if (!mission) return undefined;
  const { sample, rules } = mission;
  const level = deckLevel(sample);
  if (!level) return undefined;
  const earth = rulesOf(
    rules,
    settingsOfStations(() => false, {}, false),
  );
  const { script } = simulate(level, earth, pilot(sample.pilot));

  return deckShow(level, { actors: [replayOf(level, earth, script)] });
}

// World Workshop: a level from the deck, played to its flag by its pilot.
export default function GameDevSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const show = useMemo(makeShow, []);
  const clock = useRef(newStageClock());
  const [isDebug, setDebug] = useState(false);

  useEffect(() => {
    if (!isShown || !show || isStill) return;
    const from = performance.now();
    const length = lengthOfShow(show);
    let frame = requestAnimationFrame(function step(now) {
      clock.current.t = ((now - from) / 1000) % (length + 1);
      frame = requestAnimationFrame(step);
    });
    const timer = setTimeout(() => {
      setDebug(true);
    }, DEBUG_AT * 1000);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [isShown, isStill, show]);

  return (
    mission &&
    show && (
      <WorkshopScene
        show={show}
        clock={clock}
        circle={0}
        isDebug={isDebug}
        pieces={mission.sample.pieces}
        frameloop={isStill ? "demand" : "always"}
        hasEffects={!isStill}
        onReady={onReady}
        onFail={onFail}
      />
    )
  );
}

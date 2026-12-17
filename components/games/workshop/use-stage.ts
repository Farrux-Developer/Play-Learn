"use client";

import { useEffect, useRef, useState } from "react";
import type { Keys, Rules, WorkshopLevel } from "@/content/workshop-schema";
import { type Options, type Run, play, reachedGoal } from "@/lib/games/workshop/engine";
import { jumpLatch } from "@/lib/games/motion";
import { STEP } from "@/lib/games/workshop/loop";
import { type Show, lengthOfShow, newStageClock } from "@/lib/games/workshop/view";

// What a person may play: a level by its rules.
export type Playable = {
  readonly level: WorkshopLevel;
  readonly rules: Rules;
  readonly options?: Pick<Options, "lives" | "checkpoints" | "enemySpeed" | "push">;
};

// How long a show stays on its last moment before it runs again, and a person's run after it ends.
const HOLD_SECONDS = 1.4;
const AGAIN_SECONDS = 0.8;
// The longest run a person plays: the longest the boss's check replays.
const MAX_SECONDS = 120;

const noKeys: Keys = { left: false, right: false, jump: false };

const keyOf: Readonly<Record<string, keyof Keys>> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
};

const isWin = (level: WorkshopLevel, run: Run) =>
  level.exit === undefined ? reachedGoal(level, run) : run.ending === "exited";

// Runs the stage of a mission: its show, round and round, or the level under a person's own hands.
// It moves the clock that the scene and the picture read in every frame, and tells the page only
// what changes rarely.
export function useStage(
  show: Show,
  isStill: boolean,
  playable: Playable | undefined,
  // Above 0, the Lag's: how long each picture of the game stays, in seconds.
  hold: number,
  onRun?: (run: Run, isWon: boolean) => void,
) {
  const clock = useRef(newStageClock());
  const keys = useRef<Keys>(noKeys);
  const [jump] = useState(jumpLatch);
  const release = () => {
    keys.current = noKeys;
    jump.clear();
  };
  useEffect(() => {
    const reset = () => {
      keys.current = noKeys;
      jump.clear();
    };
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("blur", reset);
    };
  }, [jump]);
  const [isPaused, setPaused] = useState(false);
  const [isPlaying, setPlaying] = useState(false);
  // A run of the person's begins again when this grows.
  const [round, setRound] = useState(0);
  const [ending, setEnding] = useState<"won" | "lost">();
  const length = lengthOfShow(show);
  const tell = useRef(onRun);

  useEffect(() => {
    tell.current = onRun;
    clock.current.hold = hold;
  });

  // Rewind the ghost after a settings change, but preserve the playhead on pause.
  useEffect(() => {
    clock.current.t = 0;
  }, [show]);
  // The show: from its first moment, and again after a rest at its last.
  useEffect(() => {
    if (isPlaying) return;
    clock.current.live = null;
    if (isStill) {
      clock.current.t = length;

      return;
    }
    if (isPaused) return;

    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const next = clock.current.t + (Math.min(120, now - last) / 1000) * show.speed;
      last = now;
      clock.current.t = next > length + HOLD_SECONDS * show.speed ? 0 : next;
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [show, length, isPlaying, isPaused, isStill]);

  // A person's run: the engine one tick at a time, as fast as it was recorded.
  useEffect(() => {
    if (!isPlaying || !playable) return;
    const { level, rules, options } = playable;
    let isAtGoal = false;
    const run = play(
      level,
      rules,
      () => ({
        keys: ({ x }) => {
          isAtGoal = level.exit === undefined && x >= level.goal.left && x <= level.goal.right;

          return { ...keys.current, jump: jump.sample(keys.current.jump) };
        },
        // Only a stop at the goal ends a run: a person may stand and think.
        idle: () => isAtGoal && !keys.current.left && !keys.current.right && !keys.current.jump,
      }),
      { ...options, maxSeconds: MAX_SECONDS },
    );
    const first = run.next();
    if (first.done) return;
    const state = first.value;
    let before = { x: state.body.x, y: state.body.y };
    let ticks = 0;
    let saved = 0;
    let last = performance.now();
    let again: ReturnType<typeof setTimeout> | undefined;
    const stage = clock.current;
    stage.live = { state, t: 0, before, share: 1 };
    let frame = requestAnimationFrame(function step(now) {
      // Do not let switching browser tabs use up a jump or move the character.
      if (document.hidden || now - last > 500) last = now;
      saved += Math.max(0, Math.min(0.25, (now - last) / 1000));
      last = now;
      while (saved >= STEP) {
        saved -= STEP;
        before = { x: state.body.x, y: state.body.y };
        const next = run.next();
        ticks += 1;
        if (next.done) {
          const won = isWin(level, next.value);
          stage.live = { state, t: ticks * STEP, before, share: 1 };
          setEnding(won ? "won" : "lost");
          tell.current?.(next.value, won);
          if (!won) {
            again = setTimeout(() => {
              setEnding(undefined);
              setRound((value) => value + 1);
            }, AGAIN_SECONDS * 1000);
          }

          return;
        }
      }
      stage.live = { state, t: ticks * STEP, before, share: saved / STEP };
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(again);
      stage.live = null;
    };
  }, [isPlaying, playable, round, jump]);

  const restart = () => {
    release();
    setEnding(undefined);
    setRound((value) => value + 1);
  };
  const press = (key: keyof Keys, isDown: boolean) => {
    if (key === "jump" && isDown && !keys.current.jump) jump.press();
    keys.current = { ...keys.current, [key]: isDown };
  };

  return {
    clock,
    isPaused,
    isPlaying: isPlaying && playable !== undefined,
    ending,
    togglePause: () => {
      setPaused((value) => !value);
    },
    start: () => {
      release();
      setEnding(undefined);
      setPlaying(true);
    },
    stop: () => {
      setPlaying(false);
    },
    restart,
    press,
    release,
    keyOf: (code: string): keyof Keys | undefined => keyOf[code],
  };
}

"use client";

import dynamic from "next/dynamic";
import type { ForestWords } from "@/content/forest-schema";
import { Island } from "@/components/games/studio/island";

const Missions = dynamic(() =>
  import("@/components/games/forest/forest-game").then((mod) => mod.ForestGame),
);

export function LazyForestGame({ words }: { words: ForestWords }) {
  return (
    <Island forest={true}>
      <Missions words={words} />
    </Island>
  );
}

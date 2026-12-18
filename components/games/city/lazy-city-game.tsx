"use client";

import dynamic from "next/dynamic";
import type { CityWords } from "@/content/city-schema";
import { Island } from "@/components/games/studio/island";

const Missions = dynamic(() =>
  import("@/components/games/city/city-game").then((mod) => mod.CityGame),
);

export function LazyCityGame({ words }: { words: CityWords }) {
  return (
    <Island forest={false}>
      <Missions words={words} />
    </Island>
  );
}

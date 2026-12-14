"use client";

import { useTranslations } from "next-intl";
import { useMemo, useSyncExternalStore } from "react";
import { cardVariants } from "@/components/card";
import { StageView } from "@/components/games/workshop/stage-view";
import { workshopMissions } from "@/content/games/workshop";
import { rulesOf } from "@/lib/games/workshop/check";
import { deckLevel } from "@/lib/games/workshop/deck";
import { HASH_PREFIX, gameOfHash } from "@/lib/games/workshop/share";
import { deckShow } from "@/lib/games/workshop/view";

const onHash = (tell: () => void) => {
  window.addEventListener("hashchange", tell);

  return () => {
    window.removeEventListener("hashchange", tell);
  };
};
const hashNow = () => window.location.hash;
const noHash = () => "";

// A game that somebody published into a link, read strictly from the address (`#play=…`): its name is
// text and nothing else, and what is not a game of the workshop opens nothing.
export function SharedGame() {
  const t = useTranslations("Game.workshop.publish");
  const hash = useSyncExternalStore(onHash, hashNow, noHash);
  const shared = useMemo(() => {
    const game = gameOfHash(hash);
    const level = game && deckLevel(game);
    const boss = workshopMissions.find((mission) => mission.kind === "boss");
    if (!game || !level || !boss) return undefined;

    return {
      game,
      show: deckShow(level),
      playable: { level, rules: rulesOf(boss.rules, game.settings) },
    };
  }, [hash]);

  if (!hash.startsWith(HASH_PREFIX)) return null;

  return (
    <section className={cardVariants({ padding: "compact", className: "flex flex-col gap-4" })}>
      {shared ? (
        <>
          <h2 className="text-heading break-words">{t("shared", { name: shared.game.name })}</h2>
          <StageView
            show={shared.show}
            status=""
            circle={0}
            playable={shared.playable}
            pieces={shared.game.pieces}
          />
        </>
      ) : (
        <p role="status">▲ {t("sharedBroken")}</p>
      )}
    </section>
  );
}

import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import type { GameWords } from "@/content/game-schema";
import { BOSS_LEVEL } from "@/lib/game/ids";

// Every stage of an island's game as plain text, under the game: what a reader without
// JavaScript gets, what search engines read, and an overview for everyone else.
export function GameStages({ words }: { words: GameWords }) {
  const t = useTranslations("Game.host");

  return (
    <section aria-labelledby="game-stages-title" className="flex flex-col gap-4">
      <h2 id="game-stages-title" className="text-xl">
        {t("allStages")}
      </h2>
      <ol className="grid gap-4 sm:grid-cols-2">
        {words.stages.map((stage, index) => (
          <li key={stage.title} className="flex flex-col gap-1">
            <h3 className="text-base">
              {index + 1 === BOSS_LEVEL
                ? t("bossTitle", { title: stage.title })
                : t("stageTitle", { number: index + 1, title: stage.title })}
            </h3>
            <RichText text={stage.goal} />
          </li>
        ))}
      </ol>
      <noscript>
        <p className="text-sm text-muted-foreground">{t("noScript")}</p>
      </noscript>
    </section>
  );
}

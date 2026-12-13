import { useTranslations } from "next-intl";
import { RichText } from "@/components/lesson/rich-text";
import type { CityWords } from "@/content/city-schema";
import { cityMissions } from "@/content/games/city";

// Every mission of Coder City as plain text, under the game: what a reader without JavaScript
// gets, what search engines read, and an overview for everyone else.
export function MissionList({ words }: { words: CityWords }) {
  const t = useTranslations("Game.city");

  return (
    <section aria-labelledby="city-missions-title" className="flex flex-col gap-4">
      <h2 id="city-missions-title" className="text-xl">
        {t("missionsTitle")}
      </h2>
      <ol className="grid gap-4 sm:grid-cols-2">
        {cityMissions.map((mission, index) => {
          const own = words[mission.id];
          return (
            <li key={mission.id} className="flex flex-col gap-1">
              <h3 className="text-base">
                {t("missionChip", { number: index + 1, title: own.title })}
              </h3>
              <p className="text-sm text-muted-foreground">{t(`worlds.${mission.world}`)}</p>
              <RichText text={own.goal} />
            </li>
          );
        })}
      </ol>
      <noscript>
        <p className="text-sm text-muted-foreground">{t("noScript")}</p>
      </noscript>
    </section>
  );
}

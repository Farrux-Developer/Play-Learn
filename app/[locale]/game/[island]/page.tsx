import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { LazyForestGame } from "@/components/games/forest/lazy-forest-game";
import { LazyCityGame } from "@/components/games/city/lazy-city-game";
import { MissionOverview } from "@/components/games/mission/mission-overview";
import { LazyWarehouseGame } from "@/components/games/warehouse/lazy-warehouse-game";
import { LazyWorkshopGame } from "@/components/games/workshop/lazy-workshop-game";
import { PageLead, PageShell } from "@/components/page";
import { GameLeaders } from "@/components/leaders/game-leaders";
import { GameMessages } from "@/components/page-messages";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { cityWordsIn, forestWordsIn, warehouseWordsIn, workshopWordsIn } from "@/content/games";
import { BOSS_MISSION, cityMissions } from "@/content/games/city";
import { forestMissions } from "@/content/games/forest";
import { warehouseMissions } from "@/content/games/warehouse";
import { workshopMissions } from "@/content/games/workshop";
import { WORKSHOP_BOSS } from "@/content/workshop-schema";
import { pageAlternates } from "@/lib/alternates";
import { realmOf } from "@/lib/realms";
import { gameIslands, gamePath, hasGame } from "@/lib/games/islands";

export function generateStaticParams() {
  return gameIslands.map((island) => ({ island }));
}

// A link to this page shows no shell of it first, by choice: see app/[locale]/tracks/[slug]/page.tsx.
export const instant = false;

async function find(params: PageProps<"/[locale]/game/[island]">["params"]) {
  const { island } = await params;
  if (!hasGame(island)) return undefined;
  const locale = await getLocale();

  return { island, locale };
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/game/[island]">): Promise<Metadata> {
  const found = await find(params);
  const t = await getTranslations("Game");
  if (!found) return { title: t("host.notFound") };

  return {
    title: t(`islands.${found.island}.game`),
    description: t(`islands.${found.island}.description`),
    alternates: pageAlternates(found.locale, gamePath(found.island)),
  };
}

// An island's game, learnt by acting. The page arrives with the first stage's briefing and the still
// picture of its world, and the list of every stage as text; the game itself runs in the browser.
// Each game is a chunk of its own: Coder City, Neuro-Forest, Warehouse-Server, World Workshop.
export default async function IslandGamePage({ params }: PageProps<"/[locale]/game/[island]">) {
  const found = await find(params);
  if (!found) notFound();
  const { island, locale } = found;
  const t = await getTranslations("Game");
  const tWorkshop = await getTranslations("Game.workshop");
  const workshop = workshopWordsIn(locale);
  const tCity = await getTranslations("Game.city");
  const tForest = await getTranslations("Game.forest");
  const tWarehouse = await getTranslations("Game.warehouse");

  return (
    <PageShell realm={realmOf(island)} className="gap-3 py-3">
      {/* One line, so that the game itself is on the first screen. */}
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h1 className="text-heading">{t(`islands.${island}.game`)}</h1>
        <Breadcrumbs
          items={[
            { label: t("host.islands"), href: "/play" },
            { label: t(`islands.${island}.name`) },
          ]}
        />
      </header>
      {island === "ai" ? (
        <>
          <GameMessages island={island}>
            <LazyForestGame words={forestWordsIn(locale)} />
            <GameLeaders game={island} />
          </GameMessages>
          <MissionOverview
            title={tForest("missionsTitle")}
            noScript={tForest("noScript")}
            missions={forestMissions.map(({ id, world }, index) => ({
              id,
              label: tForest("mission", { number: index + 1, world: tForest(`worlds.${world}`) }),
              title: forestWordsIn(locale)[id].title,
              goal: forestWordsIn(locale)[id].goal,
              success: forestWordsIn(locale)[id].success,
            }))}
          />
        </>
      ) : island === "backend" ? (
        <>
          <GameMessages island={island}>
            <LazyWarehouseGame words={warehouseWordsIn(locale)} />
            <GameLeaders game={island} />
          </GameMessages>
          <MissionOverview
            title={tWarehouse("missionsTitle")}
            noScript={tWarehouse("noScript")}
            missions={warehouseMissions.map(({ id, world }, index) => ({
              id,
              label: tWarehouse("mission", {
                number: index + 1,
                world: tWarehouse(`worlds.${world}`),
              }),
              title: warehouseWordsIn(locale)[id].title,
              goal: warehouseWordsIn(locale)[id].goal,
              success: warehouseWordsIn(locale)[id].success,
            }))}
          />
        </>
      ) : island === "game-dev" ? (
        <>
          <GameMessages island={island}>
            <LazyWorkshopGame words={workshop} />
            <GameLeaders game={island} />
          </GameMessages>
          <MissionOverview
            title={tWorkshop("missionsTitle")}
            noScript={tWorkshop("noScript")}
            missions={workshopMissions.map(({ id, station }, index) => ({
              id,
              label:
                id === WORKSHOP_BOSS
                  ? tWorkshop("bossLabel")
                  : tWorkshop("mission", {
                      number: index + 1,
                      station: workshop.stations[station],
                    }),
              title: workshop.missions[id].title,
              goal: workshop.missions[id].goal,
              success: workshop.missions[id].success,
            }))}
          />
        </>
      ) : (
        <>
          <GameMessages island={island}>
            <LazyCityGame words={cityWordsIn(locale)} />
            <GameLeaders game={island} />
          </GameMessages>
          <MissionOverview
            title={tCity("missionsTitle")}
            noScript={tCity("noScript")}
            missions={cityMissions.map(({ id, world }, index) => ({
              id,
              label:
                id === BOSS_MISSION
                  ? tCity("bossLabel")
                  : tCity("mission", { number: index + 1, world: tCity(`worlds.${world}`) }),
              title: cityWordsIn(locale)[id].title,
              goal: cityWordsIn(locale)[id].goal,
              success: cityWordsIn(locale)[id].success,
            }))}
          />
        </>
      )}
      <PageLead>{t(`islands.${island}.description`)}</PageLead>
    </PageShell>
  );
}

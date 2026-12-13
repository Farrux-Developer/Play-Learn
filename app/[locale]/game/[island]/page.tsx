import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { LazyForestGame } from "@/components/games/forest/lazy-forest-game";
import { LazyCityGame } from "@/components/games/city/lazy-city-game";
import { MissionList } from "@/components/games/city/mission-list";
import { MissionOverview } from "@/components/games/mission/mission-overview";
import { LazyWarehouseGame } from "@/components/games/warehouse/lazy-warehouse-game";
import { LazyWorkshopGame } from "@/components/games/workshop/lazy-workshop-game";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { GameLeaders } from "@/components/leaders/game-leaders";
import { PageMessages } from "@/components/page-messages";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { cityWordsIn, forestWordsIn, warehouseWordsIn, workshopWordsIn } from "@/content/games";
import { forestMissions } from "@/content/games/forest";
import { warehouseMissions } from "@/content/games/warehouse";
import { workshopMissions } from "@/content/games/workshop";
import { WORKSHOP_BOSS } from "@/content/workshop-schema";
import { islandNamespaces } from "@/i18n/messages";
import { pageAlternates } from "@/lib/alternates";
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
  const tForest = await getTranslations("Game.forest");
  const tWarehouse = await getTranslations("Game.warehouse");
  const tHeader = await getTranslations("Header");

  return (
    <PageShell>
      <PageHeader folio={tHeader("learn")}>
        <Breadcrumbs
          items={[
            { label: t("host.islands"), href: "/play" },
            { label: t(`islands.${island}.name`) },
          ]}
        />
        <PageTitle>{t(`islands.${island}.game`)}</PageTitle>
        <PageLead>{t(`islands.${island}.description`)}</PageLead>
      </PageHeader>
      {island === "ai" ? (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <LazyForestGame words={forestWordsIn(locale)} />
            <GameLeaders game={island} />
          </PageMessages>
          <MissionOverview
            title={tForest("missionsTitle")}
            noScript={tForest("noScript")}
            missions={forestMissions.map(({ id, world }, index) => ({
              id,
              label: tForest("mission", { number: index + 1, world: tForest(`worlds.${world}`) }),
              title: forestWordsIn(locale)[id].title,
              goal: forestWordsIn(locale)[id].goal,
            }))}
          />
        </>
      ) : island === "backend" ? (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <LazyWarehouseGame words={warehouseWordsIn(locale)} />
            <GameLeaders game={island} />
          </PageMessages>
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
            }))}
          />
        </>
      ) : island === "game-dev" ? (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <LazyWorkshopGame words={workshop} />
            <GameLeaders game={island} />
          </PageMessages>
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
            }))}
          />
        </>
      ) : (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <LazyCityGame words={cityWordsIn(locale)} />
            <GameLeaders game={island} />
          </PageMessages>
          <MissionList words={cityWordsIn(locale)} />
        </>
      )}
    </PageShell>
  );
}

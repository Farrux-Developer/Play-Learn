import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { LazyCityGame } from "@/components/games/city/lazy-city-game";
import { MissionList } from "@/components/games/city/mission-list";
import { GameHost } from "@/components/games/game-host";
import { GamePicture } from "@/components/games/game-picture";
import { GameStages } from "@/components/games/game-stages";
import { HowToPlay } from "@/components/games/how-to-play";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { cityWordsIn, gameWordsIn } from "@/content/games";
import { islandNamespaces } from "@/i18n/messages";
import { realmOf } from "@/lib/realms";
import { pageAlternates } from "@/lib/alternates";
import { gameIslands, gamePath, hasGame, isHosted } from "@/lib/games/islands";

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
// Web's game is Coder City (components/games/city/); the others run in GameHost, each a chunk of
// its own.
export default async function IslandGamePage({ params }: PageProps<"/[locale]/game/[island]">) {
  const found = await find(params);
  if (!found) notFound();
  const { island, locale } = found;
  const t = await getTranslations("Game");
  const tHeader = await getTranslations("Header");

  return (
    <PageShell realm={realmOf(island)}>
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
      <HowToPlay island={island} />
      {isHosted(island) ? (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <GameHost
              island={island}
              words={gameWordsIn(locale, island)}
              bossName={t(`islands.${island}.boss`)}
              picture={<GamePicture island={island} />}
            />
          </PageMessages>
          <GameStages words={gameWordsIn(locale, island)} />
        </>
      ) : (
        <>
          <PageMessages namespaces={islandNamespaces}>
            <LazyCityGame words={cityWordsIn(locale)} />
          </PageMessages>
          <MissionList words={cityWordsIn(locale)} />
        </>
      )}
    </PageShell>
  );
}

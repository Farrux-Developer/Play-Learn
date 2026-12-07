import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { GameLobby } from "@/components/game/game-lobby";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { tracksIn } from "@/content";
import { islandsIn } from "@/content/islands";
import { gameNamespaces } from "@/i18n/messages";
import { pageAlternates } from "@/lib/alternates";
import { islandOrder } from "@/lib/game/biomes";
import { gameName } from "@/lib/site";
import { findTrack, trackLessons } from "@/lib/tracks";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Game");

  return {
    title: gameName,
    description: t("description"),
    alternates: pageAlternates(await getLocale(), "/game"),
  };
}

export default async function GamePage() {
  const t = await getTranslations("Game");
  const locale = await getLocale();
  const islands = islandsIn(locale);
  const tracks = tracksIn(locale);
  // In the order of the tracks. Of the islands, only the names cross to the browser: their
  // challenges load when a game starts. The lesson ids feed the panel's line of track progress.
  const outlines = islandOrder.flatMap((slug) => {
    const island = islands.find((candidate) => candidate.track === slug);
    if (!island) return [];
    const track = findTrack(tracks, slug);

    return [
      {
        slug,
        name: island.name,
        boss: island.boss.name,
        lessonIds: track ? trackLessons(track).map((lesson) => lesson.id) : [],
      },
    ];
  });

  return (
    <PageShell>
      <PageHeader>
        <PageTitle>{gameName}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      {/* The game's words reach the browser with this page only. */}
      <PageMessages namespaces={gameNamespaces}>
        <GameLobby islands={outlines} />
      </PageMessages>
    </PageShell>
  );
}

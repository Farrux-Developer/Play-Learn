import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { GameLobby } from "@/components/game/game-lobby";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { tracksIn } from "@/content";
import { cityMissionIds } from "@/content/games/city";
import { cityWordsIn, gameWordsIn } from "@/content/games";
import { gameNamespaces } from "@/i18n/messages";
import { pageAlternates } from "@/lib/alternates";
import { islandOrder } from "@/lib/game/islands";
import { hasGame, isHosted } from "@/lib/games/islands";
import { gameName } from "@/lib/site";
import { findTrack, trackLessons, trackPath } from "@/lib/tracks";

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
  const tHeader = await getTranslations("Header");
  const locale = await getLocale();
  const tracks = tracksIn(locale);
  // In the order of the tracks. Of a game, only its stages' titles cross to the browser: the
  // game itself is on its island's page. The lesson ids feed the panel's line of track progress.
  const outlines = islandOrder.flatMap((slug) => {
    const track = findTrack(tracks, slug);
    if (!track) return [];

    return [
      {
        slug,
        name: t(`islands.${slug}.name`),
        boss: t(`islands.${slug}.boss`),
        stageTitles: !hasGame(slug)
          ? []
          : isHosted(slug)
            ? gameWordsIn(locale, slug).stages.map((stage) => stage.title)
            : cityMissionIds.map((id) => cityWordsIn(locale)[id].title),
        track: {
          title: track.title,
          href: trackPath(track),
          lessonIds: trackLessons(track).map((lesson) => lesson.id),
        },
      },
    ];
  });

  return (
    <PageShell>
      <PageHeader folio={tHeader("learn")}>
        <PageTitle>{gameName}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      {/* The lobby's words reach the browser with this page only. */}
      <PageMessages namespaces={gameNamespaces}>
        <GameLobby islands={outlines} />
      </PageMessages>
    </PageShell>
  );
}

import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { GameLobby } from "@/components/game/game-lobby";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { islandsIn } from "@/content/islands";
import { gameNamespaces } from "@/i18n/messages";
import { pageAlternates } from "@/lib/alternates";
import { gameName } from "@/lib/site";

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

  return (
    <PageShell>
      <PageHeader>
        <PageTitle>{gameName}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      {/* The game's words reach the browser with this page only. Of the islands, only the names
          cross: their challenges load when a game starts. */}
      <PageMessages namespaces={gameNamespaces}>
        <GameLobby
          islands={islandsIn(await getLocale()).map((island) => ({
            slug: island.track,
            name: island.name,
            boss: island.boss.name,
          }))}
        />
      </PageMessages>
    </PageShell>
  );
}

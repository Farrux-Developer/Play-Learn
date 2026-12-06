import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { GameLobby } from "@/components/game/game-lobby";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { tracksIn } from "@/content";
import { gameNamespaces } from "@/i18n/messages";
import { pageAlternates } from "@/lib/alternates";
import { trackOutline } from "@/lib/game/questions";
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
      {/* The game's words reach the browser with this page only. Of the course, only the outlines
          cross: the questions load when a game starts. */}
      <PageMessages namespaces={gameNamespaces}>
        <GameLobby tracks={tracksIn(await getLocale()).map(trackOutline)} />
      </PageMessages>
    </PageShell>
  );
}

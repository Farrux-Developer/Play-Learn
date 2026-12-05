import type { Metadata } from "next";
import { GameLobby } from "@/components/game/game-lobby";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { tracks } from "@/content";
import { trackOutline } from "@/lib/game/questions";

export const metadata: Metadata = {
  title: "Code Quest — Play-Learn",
  description:
    "Игра-платформер для повторения: собирайте фрагменты кода и отвечайте на вопросы из пройденных уроков.",
};

export default function GamePage() {
  return (
    <PageShell>
      <PageHeader>
        <PageTitle>Code Quest</PageTitle>
        <PageLead>
          Игра для повторения. Соберите на уровне все фрагменты кода: каждый задаёт вопрос из
          уроков, которые вы уже прошли. Верные ответы открывают портал на следующий уровень.
        </PageLead>
      </PageHeader>
      {/* Only the outlines cross to the browser: the questions load when a game starts. */}
      <GameLobby tracks={tracks.map(trackOutline)} />
    </PageShell>
  );
}

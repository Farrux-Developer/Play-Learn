import type { Metadata } from "next";
import { GameLobby } from "@/components/game/game-lobby";
import { SiteHeader } from "@/components/site-header";
import { tracks } from "@/content";
import { trackOutline } from "@/lib/game/questions";

export const metadata: Metadata = {
  title: "Code Quest — Play-Learn",
  description:
    "Игра-платформер для повторения: собирайте фрагменты кода и отвечайте на вопросы из пройденных уроков.",
};

export default function GamePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold sm:text-4xl">Code Quest</h1>
          <p className="max-w-2xl leading-7 text-muted-foreground">
            Игра для повторения. Соберите на уровне все фрагменты кода: каждый задаёт вопрос из
            уроков, которые вы уже прошли. Верные ответы открывают портал на следующий уровень.
          </p>
        </div>
        {/* Only the outlines cross to the browser: the questions load when a game starts. */}
        <GameLobby tracks={tracks.map(trackOutline)} />
      </main>
    </>
  );
}

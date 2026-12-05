import type { Metadata } from "next";
import { GateCheck } from "@/components/gate-check";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { SyncCard } from "@/components/progress/sync-card";
import { TrackList } from "@/components/tracks/track-list";
import { tracks } from "@/content";

export const metadata: Metadata = {
  title: "Учебные треки — Play-Learn",
  description:
    "Четыре пути в IT с нуля: веб-разработка, машинное обучение, backend и разработка игр.",
};

export default function TracksPage() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Учебные треки</h1>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          Выберите направление и идите по урокам. В каждом уроке — объяснение простыми словами,
          задания с мгновенной проверкой и короткий тест. Опыт программирования не нужен.
        </p>
      </div>
      <ProgressSummary />
      <TrackList tracks={tracks} />
      <SyncCard />
      <GateCheck />
    </main>
  );
}

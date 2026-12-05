import type { Metadata } from "next";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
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
    <PageShell>
      <PageHeader>
        <PageTitle>Учебные треки</PageTitle>
        <PageLead>
          Выберите направление и идите по урокам. В каждом уроке — объяснение простыми словами,
          задания с мгновенной проверкой и короткий тест. Опыт программирования не нужен.
        </PageLead>
      </PageHeader>
      <ProgressSummary />
      <TrackList tracks={tracks} />
      <SyncCard />
    </PageShell>
  );
}

import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { SyncCard } from "@/components/progress/sync-card";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Tracks");

  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(await getLocale(), "/tracks"),
  };
}

export default async function TracksPage() {
  const t = await getTranslations("Tracks");

  return (
    <PageShell>
      <PageHeader>
        <PageTitle>{t("title")}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      <ProgressSummary />
      <TrackList tracks={tracksIn(await getLocale())} />
      <SyncCard />
    </PageShell>
  );
}

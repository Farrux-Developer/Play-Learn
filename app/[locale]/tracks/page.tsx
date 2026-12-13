import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { PageHeader, PageLead, PageShell, PageTitle, SectionRule } from "@/components/page";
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
  const tracks = tracksIn(await getLocale());

  return (
    <PageShell className="gap-10">
      <SmoothScroll />
      <PageHeader folio={t("folio")}>
        <PageTitle>{t("title")}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      {/* Each section opens with the section rule and its folio: the directions, then the path. */}
      <div className="flex flex-col gap-6">
        <SectionRule index={1} label={t("sections.tracks")} />
        <TrackList tracks={tracks} />
      </div>
      {/* The account that keeps what is done across a learner's devices. */}
      <div className="flex flex-col gap-6">
        <SectionRule index={2} label={t("sections.progress")} />
        <div className="flex items-end gap-2">
          <div className="max-w-reading min-w-0 flex-1">
            <SyncCard />
          </div>
          <HiddenSeed id="catalog" className="shrink-0" />
        </div>
      </div>
    </PageShell>
  );
}

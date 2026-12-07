import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { BentoCell, BentoGrid } from "@/components/fx/bento";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { WaveDivider } from "@/components/fx/wave-divider";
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
    <PageShell className="gap-10">
      {/* A reading page: the wheel scrolls smoothly, once the visitor shows interest. */}
      <SmoothScroll />
      <PageHeader aurora>
        <PageTitle>{t("title")}</PageTitle>
        <PageLead>{t("lead")}</PageLead>
      </PageHeader>
      <TrackList tracks={tracksIn(await getLocale())} />
      <WaveDivider flip className="-my-4" />
      <BentoGrid>
        <BentoCell cols={4}>
          <ProgressSummary />
        </BentoCell>
        <BentoCell cols={2}>
          <SyncCard />
        </BentoCell>
      </BentoGrid>
    </PageShell>
  );
}

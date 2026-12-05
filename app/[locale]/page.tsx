import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { HeroSection } from "@/components/hero/hero-section";
import { PageShell } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { LazyProgressScene } from "@/components/three/lazy-progress-scene";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { pageAlternates } from "@/lib/alternates";
import { courseXp } from "@/lib/tracks";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

export default async function Home() {
  const t = await getTranslations("Home");
  const tracks = tracksIn(await getLocale());

  return (
    <PageShell>
      <HeroSection />
      <div className="grid gap-4 md:grid-cols-2">
        <LazyProgressScene courseXp={courseXp(tracks)} />
        <ProgressSummary />
      </div>
      <section aria-labelledby="tracks-title" className="flex flex-col gap-4">
        <h2 id="tracks-title" className="text-2xl">
          {t("tracks")}
        </h2>
        <TrackList tracks={tracks} headingLevel="h3" />
      </section>
    </PageShell>
  );
}

import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { HeroSection } from "@/components/hero/hero-section";
import { PageColumn, PageShell, SectionRule } from "@/components/page";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

// The home page: the hero, which reaches the window's edges, then one section in the page's
// column, the four tracks of the reference, opened by the section rule "01 — Yoʻnalishlar".
export default async function Home() {
  const t = await getTranslations("Home");
  const tracks = tracksIn(await getLocale());

  return (
    <PageShell className="max-w-none gap-4 px-0 pt-0 sm:gap-8">
      <HeroSection />
      <PageColumn>
        <section aria-labelledby="tracks-title" className="flex flex-col gap-8">
          <header className="flex flex-col gap-3">
            <SectionRule index={1} label={t("folio")} />
            <h2 id="tracks-title" className="text-title">
              {t("tracks")}
            </h2>
          </header>
          <TrackList tracks={tracks} headingLevel="h3" />
        </section>
      </PageColumn>
    </PageShell>
  );
}

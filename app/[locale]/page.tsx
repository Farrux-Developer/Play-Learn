import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { HeroSection } from "@/components/hero/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { PageShell } from "@/components/page";
import { type ProfileDirection, ProfileCard } from "@/components/progress/profile-card";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { Reveal } from "@/components/reveal";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { pageAlternates } from "@/lib/alternates";
import { isDirectionId } from "@/lib/content";
import { courseXp, firstTaskPath, trackLessons, trackPath } from "@/lib/tracks";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

export default async function Home() {
  const t = await getTranslations("Home");
  const tracks = tracksIn(await getLocale());
  const directions: ProfileDirection[] = tracks.flatMap((track) =>
    isDirectionId(track.id)
      ? [
          {
            id: track.id,
            title: track.title,
            href: trackPath(track),
            lessonIds: trackLessons(track).map((lesson) => lesson.id),
          },
        ]
      : [],
  );
  const firstTrack = tracks.at(0);

  return (
    <PageShell className="gap-16">
      <HeroSection />
      <HowItWorks />
      <section aria-labelledby="path-title" className="flex flex-col gap-6">
        <Reveal className="flex flex-col gap-2">
          <h2 id="path-title" className="text-section">
            {t("pathTitle")}
          </h2>
          <p className="max-w-2xl text-lead text-muted-foreground">{t("pathLead")}</p>
        </Reveal>
        <TrackList tracks={tracks} headingLevel="h3" />
      </section>
      <Reveal className="grid items-start gap-5 lg:grid-cols-[1.1fr_1fr]">
        <ProfileCard
          courseXp={courseXp(tracks)}
          directions={directions}
          firstTaskHref={firstTrack ? firstTaskPath(firstTrack) : "/tracks"}
        />
        <ProgressSummary />
      </Reveal>
    </PageShell>
  );
}

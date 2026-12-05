import { HeroSection } from "@/components/hero/hero-section";
import { PageShell } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { LazyProgressScene } from "@/components/three/lazy-progress-scene";
import { TrackList } from "@/components/tracks/track-list";
import { tracks } from "@/content";
import { courseXp } from "@/lib/tracks";

export default function Home() {
  return (
    <PageShell>
      <HeroSection />
      <div className="grid items-start gap-4 md:grid-cols-2">
        <LazyProgressScene courseXp={courseXp(tracks)} />
        <ProgressSummary />
      </div>
      <section aria-labelledby="tracks-title" className="flex flex-col gap-4">
        <h2 id="tracks-title" className="text-2xl">
          Учебные треки
        </h2>
        <TrackList tracks={tracks} headingLevel="h3" />
      </section>
    </PageShell>
  );
}

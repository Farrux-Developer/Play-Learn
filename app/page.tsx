import { HeroSection } from "@/components/hero/hero-section";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { LazyProgressScene } from "@/components/three/lazy-progress-scene";
import { TrackList } from "@/components/tracks/track-list";
import { tracks } from "@/content";
import { courseXp } from "@/lib/tracks";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-10 sm:py-16">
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
      </div>
    </main>
  );
}

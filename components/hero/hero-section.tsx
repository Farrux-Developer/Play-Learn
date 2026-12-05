import { cacheLife } from "next/cache";
import { HeroIllustration } from "@/components/hero/hero-illustration";
import { HeroStage } from "@/components/hero/hero-stage";
import { StartLearningButton } from "@/components/hero/start-learning-button";
import { directions } from "@/lib/content";
import { buildIllustration, labelAnchors } from "@/lib/hero/illustration";

// Three.js stamps each object it creates with a random id, which Cache Components does not allow
// while prerendering. Cached, the drawing is computed once, at build time.
async function drawHero() {
  "use cache";
  // It only changes with a new build.
  cacheLife("max");

  // A cached function has to be async, and there is nothing to await here.
  return Promise.resolve({ art: buildIllustration(), anchors: labelAnchors() });
}

export async function HeroSection() {
  const { art, anchors } = await drawHero();
  const labels = directions.map(({ id, title }) => ({ id, title, ...anchors[id] }));
  const titles = directions.map(({ title }) => title).join(", ");

  return (
    // `overflow-clip` keeps labels that move with the camera from widening the page. The section
    // reaches into the page's side padding, so a label at the edge of the stage is not cut off.
    <section aria-labelledby="hero-title" className="-mx-4 overflow-clip px-4">
      <HeroStage
        illustration={<HeroIllustration art={art} />}
        labels={labels}
        description={`Парящие острова направлений: ${titles}`}
      >
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <h1 id="hero-title" className="text-4xl font-bold sm:text-5xl lg:text-6xl">
            Play-Learn
          </h1>
          <p className="max-w-md text-lg text-balance text-muted-foreground lg:text-xl">
            Изучайте IT с нуля до профессионала&nbsp;— по одному уроку за раз.
          </p>
          <StartLearningButton />
        </div>
      </HeroStage>
    </section>
  );
}

import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import { Aurora } from "@/components/fx/aurora";
import { accent } from "@/components/fx/gradient-text";
import { Particles } from "@/components/fx/particles";
import { HeroIllustration } from "@/components/hero/hero-illustration";
import { HeroStage } from "@/components/hero/hero-stage";
import { StartLearningButton } from "@/components/hero/start-learning-button";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { directions } from "@/lib/content";
import { buildIllustration, labelAnchors } from "@/lib/hero/illustration";
import { siteName } from "@/lib/site";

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
  const t = await getTranslations("Hero");
  const { art, anchors } = await drawHero();
  const labels = directions.map(({ id, title }) => ({ id, title, ...anchors[id] }));
  const titles = directions.map(({ title }) => title).join(", ");

  // The second half of the name, after its hyphen, in the accent's gradient: Play-<Learn>.
  const [play, learn] = siteName.split("-");

  return (
    // `overflow-clip` keeps labels that move with the camera, and the aurora, from widening the page.
    // The section reaches into the page's side padding, so a label at the edge of the stage is not
    // cut off.
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mx-4 overflow-clip px-4 sm:pt-4"
    >
      <Aurora />
      <Particles />
      <HeroStage
        illustration={<HeroIllustration art={art} />}
        labels={labels}
        description={t("islands", { titles })}
      >
        {/* Tighter on a phone, so that the button is on the first screen at 360 by 640. */}
        <div className="flex flex-col items-center gap-3 text-center sm:gap-5 lg:items-start lg:text-left">
          <p className="group inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium text-muted-foreground shadow-soft">
            <Sparkles aria-hidden="true" className="icon-pop size-4 text-warning" />
            {t("eyebrow")}
          </p>
          <h1 id="hero-title" className="text-display font-bold">
            {play}-<span className="text-gradient">{learn}</span>
          </h1>
          <p className="max-w-md text-base text-balance text-muted-foreground sm:text-lg lg:text-xl">
            {t.rich("lead", { accent })}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <StartLearningButton>{t("start")}</StartLearningButton>
            <Link
              href="/tracks"
              className={buttonVariants({
                variant: "outline",
                size: "touch",
                className: "h-12 px-6 text-base",
              })}
            >
              {t("reference")}
            </Link>
          </div>
        </div>
      </HeroStage>
    </section>
  );
}

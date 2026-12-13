import { getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import { HeroIllustration } from "@/components/hero/hero-illustration";
import type { HeroName, HeroNamesFrame } from "@/components/hero/hero-names";
import { HeroStage } from "@/components/hero/hero-stage";
import { StartLearningButton } from "@/components/hero/start-learning-button";
import { buildIllustration } from "@/lib/hero/illustration";
import type { Arrangement } from "@/lib/hero/layout";
import { frameAspect, type NamePlace, namePlaces } from "@/lib/hero/view";
import { type LandmarkId, landmarkIds } from "@/lib/landmarks/tones";
import { siteName } from "@/lib/site";

// Projecting four landmarks in two arrangements takes over a second. Cached, the drawing is
// computed once, at build time.
async function drawHero() {
  "use cache";
  // It only changes with a new build.
  cacheLife("max");

  // A cached function has to be async, and there is nothing to await here.
  return Promise.resolve(buildIllustration());
}

// How wide a name's column may be: up to its neighbours in the row and to the frame's edges, as
// if the columns were laid side by side, less a little air between them.
function columnWidth(place: NamePlace, places: readonly NamePlace[]): number {
  const row = places.filter((other) => other.top === place.top && other.id !== place.id);
  const room = Math.min(
    2 * place.x,
    2 * (1 - place.x),
    ...row.map((other) => Math.abs(other.x - place.x)),
  );

  return room * 0.96;
}

// The hero (docs/superpowers/specs/2026-12-11-redesign-design.md, section 3): four landmarks on a
// gilt rete, their names beneath, one button. Nothing else is visible: the site's name is the
// page's <h1>, which the header shows from 640 px and which stands above the stage below that.
export async function HeroSection() {
  const t = await getTranslations("Hero");
  const art = await drawHero();
  // Not typed by annotation: a contextual type makes next-intl's `t` ask for arguments.
  const names = {
    web: t("directions.web"),
    ai: t("directions.ai"),
    backend: t("directions.backend"),
    "game-dev": t("directions.gameDev"),
  };
  const nameOf = (id: LandmarkId): string => names[id];
  const frameOf = (arrangement: Arrangement): HeroNamesFrame => {
    const places = namePlaces(arrangement);
    const plates = places.map((place): HeroName => ({
      id: place.id,
      name: nameOf(place.id),
      index: String(landmarkIds.indexOf(place.id) + 1).padStart(2, "0"),
      x: place.x,
      width: columnWidth(place, places),
      tip: place.tip,
      top: place.top,
    }));

    return { aspect: frameAspect(arrangement), names: plates };
  };

  return (
    // It reaches the window's edges: the page's column holds what follows it.
    <section aria-labelledby="hero-title">
      <HeroStage
        title={
          <h1 id="hero-title" className="shrink-0 text-base text-muted-foreground sm:sr-only">
            {siteName}
          </h1>
        }
        illustration={<HeroIllustration art={art} />}
        frames={{ arc: frameOf("arc"), grid: frameOf("grid") }}
        description={t("islands", { titles: landmarkIds.map(nameOf).join(", ") })}
      >
        <StartLearningButton>{t("start")}</StartLearningButton>
      </HeroStage>
    </section>
  );
}

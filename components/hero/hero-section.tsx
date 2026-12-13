import { getTranslations } from "next-intl/server";
import { cacheLife } from "next/cache";
import { RiseLines } from "@/components/fx/rise-lines";
import { HeroIllustration } from "@/components/hero/hero-illustration";
import type { HeroDirection, HeroNamesFrame } from "@/components/hero/hero-names";
import { HeroStage } from "@/components/hero/hero-stage";
import { gamePath } from "@/lib/games/islands";
import { buildIllustration } from "@/lib/hero/illustration";
import type { Arrangement } from "@/lib/hero/layout";
import { frameAspect, namePlaces } from "@/lib/hero/view";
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

const frameOf = (arrangement: Arrangement): HeroNamesFrame => ({
  aspect: frameAspect(arrangement),
  places: namePlaces(arrangement).map(({ x, top }) => ({ x, top })),
});

// The home page's opening: the name, one line about the site, and the carousel of the four
// directions with the way into their games.
export async function HeroSection() {
  const t = await getTranslations("Hero");
  const tGame = await getTranslations("Game.islands");
  const art = await drawHero();
  // Not typed by annotation: a contextual type makes next-intl's `t` ask for arguments.
  const names = {
    web: t("directions.web"),
    ai: t("directions.ai"),
    backend: t("directions.backend"),
    "game-dev": t("directions.gameDev"),
  };
  const nameOf = (id: LandmarkId): string => names[id];
  const directions = landmarkIds.map((id): HeroDirection => {
    const name = nameOf(id);
    const game = tGame(`${id}.game`);

    return {
      id,
      name,
      game,
      text: t(`games.${id}`, { game }),
      href: gamePath(id),
      learnLabel: t("learnLabel", { direction: name, game }),
    };
  });

  return (
    // It reaches the window's edges: the page's column holds what follows it.
    <section aria-labelledby="hero-title">
      <HeroStage
        title={
          <header className="flex shrink-0 flex-col items-center gap-1 px-4 text-center">
            <h1 id="hero-title" className="text-display">
              <RiseLines lines={[siteName]} />
            </h1>
            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              <RiseLines index={1} lines={[t("subtitle")]} />
            </p>
          </header>
        }
        illustration={<HeroIllustration art={art} />}
        frames={{ wide: frameOf("wide"), tall: frameOf("tall") }}
        directions={directions}
        words={{
          start: t("start"),
          hint: t("hint"),
          learn: t("learn"),
          back: t("back"),
          pause: t("pause"),
          resume: t("resume"),
        }}
        description={t("islands", { titles: landmarkIds.map(nameOf).join(", ") })}
      />
    </section>
  );
}

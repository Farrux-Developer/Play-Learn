import { ArrowRight, CodeXml } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { HeroCarousel, type CarouselWorld } from "@/components/home/hero-carousel";
import { HeroParallax } from "@/components/home/hero-parallax";
import { panorama, realmPictures } from "@/components/realm/realm-images";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { gameIslands, gamePath } from "@/lib/games/islands";
import { realmOf } from "@/lib/realms";
import { trackPath } from "@/lib/tracks";
import { cn } from "@/lib/utils";

// The panorama is the first thing a visitor sees: the browser fetches it at once, first.
const eager = "eager";
const high = "high";
const blurred = "blur";
const lazy = "lazy";

// Bits of real code that drift up behind the words, as embers rise from a fire: the four worlds'
// own languages. Code, not prose, so the same in every language.
const embers = [
  { code: "<h1>", left: 6, delay: 0, dir: "dir-web" },
  { code: "{ }", left: 18, delay: 7, dir: "dir-backend" },
  { code: "fn()", left: 31, delay: 3, dir: "dir-ai" },
  { code: "</>", left: 44, delay: 11, dir: "dir-game-dev" },
  { code: "SELECT", left: 57, delay: 5, dir: "dir-backend" },
  { code: "=>", left: 69, delay: 9, dir: "dir-web" },
  { code: "if", left: 81, delay: 2, dir: "dir-game-dev" },
  { code: "[0, 1]", left: 92, delay: 13, dir: "dir-ai" },
] as const;

// Fireflies: small lights that wander over the picture.
const fireflies = Array.from({ length: 14 }, (_, index) => ({
  left: (index * 37) % 100,
  top: 18 + ((index * 53) % 70),
  delay: (index * 1.7) % 9,
  span: 7 + (index % 5) * 2,
}));

// The home page's opening, a whole screen. Behind it the painted panorama drifts slowly and,
// once a world is chosen, gives way to that world's picture; code rises like embers and fireflies
// wander. In front, the headline, one line and the button, and the wheel of the four worlds
// (HeroCarousel): pressing an island brings it forward and opens its panel with "Play". It follows
// the theme: the night's veil, or the day's.
export async function HomeHero() {
  const t = await getTranslations("Hero");
  const tr = await getTranslations("Realms");
  const tg = await getTranslations("Game");

  const worlds: CarouselWorld[] = gameIslands.map((island) => {
    const realm = realmOf(island) ?? "web";

    return {
      id: island,
      realm,
      place: tr(`${realm}.place`),
      game: tg(`islands.${island}.game`),
      description: tg(`islands.${island}.description`),
      gameHref: gamePath(island),
      trackHref: trackPath({ slug: island }),
    };
  });

  return (
    <section
      aria-labelledby="hero-title"
      data-testid="hero"
      className="home-hero relative isolate overflow-hidden text-foreground"
    >
      <HeroParallax />
      <div aria-hidden="true" data-decoration="" className="absolute inset-0 -z-10">
        <Image
          src={panorama.image}
          alt=""
          fill
          loading={eager}
          fetchPriority={high}
          placeholder={blurred}
          sizes="100vw"
          className="hero-bg object-cover"
        />
        {/* Each world's picture, small and soft, shown when its island is chosen. */}
        {gameIslands.map((island) => {
          const realm = realmOf(island) ?? "web";

          return (
            <Image
              key={island}
              src={realmPictures[realm].image}
              alt=""
              fill
              loading={lazy}
              sizes="160px"
              data-world={island}
              className="hero-world-bg object-cover"
            />
          );
        })}
        <div className="hero-veil absolute inset-0" />
        <div className="hero-glow absolute inset-0" />
        {fireflies.map((fly, index) => (
          <span
            key={index}
            className="hero-firefly"
            style={{
              left: `${String(fly.left)}%`,
              top: `${String(fly.top)}%`,
              animationDelay: `${String(fly.delay)}s`,
              animationDuration: `${String(fly.span)}s`,
            }}
          />
        ))}
        {embers.map((ember) => (
          <span
            key={ember.code}
            className={cn("hero-ember font-mono text-dir-ink", ember.dir)}
            style={{ left: `${String(ember.left)}%`, animationDelay: `${String(ember.delay)}s` }}
          >
            {ember.code}
          </span>
        ))}
        <div className="realm-grain" />
      </div>

      <div className="mx-auto grid w-full max-w-page items-center gap-8 px-4 pt-10 pb-14 sm:pt-14 lg:min-h-[calc(100svh-4.25rem)] lg:grid-cols-12 lg:gap-6 lg:py-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <h1 id="hero-title" className="hero-title hero-headline">
            {t.rich("headline", {
              accent: (chunks) => <span className="hero-accent">{chunks}</span>,
            })}
          </h1>
          <p className="hero-lead max-w-md text-lg leading-8 text-foreground/90">{t("subtitle")}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/play"
              className={cn(
                buttonVariants({ size: "touch" }),
                "hero-cta h-14 gap-2.5 px-8 text-base",
              )}
            >
              {t("start")}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            <Link
              href={gamePath("web", 1)}
              prefetch={false}
              className={cn(
                buttonVariants({ variant: "outline", size: "touch" }),
                "h-14 gap-2 px-5 text-base",
              )}
            >
              <CodeXml aria-hidden="true" className="size-5 text-wood" />
              {t("tryMission")}
            </Link>
          </div>
        </div>
        <div className="flex justify-center lg:col-span-7">
          <HeroCarousel
            worlds={worlds}
            words={{
              scene: t("scene"),
              hint: t("carousel.hint"),
              play: t("carousel.play"),
              lessons: t("carousel.lessons"),
              back: t("carousel.back"),
              howTitle: t("carousel.howTitle"),
              steps: [t("carousel.step1"), t("carousel.step2"), t("carousel.step3")],
              chosen: t("carousel.chosen"),
            }}
          />
        </div>
      </div>
    </section>
  );
}

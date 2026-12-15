import { ArrowRight, Code2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { HeroParallax } from "@/components/home/hero-parallax";
import { HeroWorlds } from "@/components/home/hero-worlds";
import { panorama } from "@/components/realm/realm-images";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// The panorama is the first thing a visitor sees: the browser fetches it at once, first.
const eager = "eager";
const high = "high";
const blurred = "blur";

// The home page's opening, always at night: the painted panorama behind it, darkened where the
// words stand; the headline, one line, two buttons, and the four worlds as 3D islands turning on
// the right (HeroWorlds). Nothing scrolls sideways.
export async function HomeHero() {
  const t = await getTranslations("Hero");

  return (
    <section
      aria-labelledby="hero-title"
      data-testid="hero"
      className="home-hero dark relative isolate overflow-hidden bg-background text-foreground"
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
        <div className="hero-veil absolute inset-0" />
        <div className="realm-grain" />
      </div>

      <div className="mx-auto grid w-full max-w-page items-center gap-10 px-4 pt-12 pb-16 sm:pt-16 lg:min-h-[calc(100svh-4.25rem)] lg:grid-cols-12 lg:gap-6 lg:py-16">
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <h1 id="hero-title" className="hero-title hero-headline">
            {t.rich("headline", {
              accent: (chunks) => <span className="text-foreground/75">{chunks}</span>,
            })}
          </h1>
          <p className="hero-lead max-w-xl text-lg leading-8 text-foreground/90">{t("subtitle")}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/play"
              className={cn(buttonVariants({ size: "touch" }), "h-14 gap-2.5 px-8 text-base")}
            >
              {t("start")}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            <a
              href="#try"
              className={cn(
                buttonVariants({ variant: "outline", size: "touch" }),
                "h-14 gap-2.5 px-7 text-base",
              )}
            >
              <Code2 aria-hidden="true" className="size-5" />
              {t("choose")}
            </a>
          </div>
        </div>
        <div className="flex justify-center lg:col-span-6">
          <HeroWorlds description={t("scene")} />
        </div>
      </div>
    </section>
  );
}

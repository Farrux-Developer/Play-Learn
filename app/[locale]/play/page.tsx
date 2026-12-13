import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { Chip } from "@/components/chip";
import { StatusShape } from "@/components/games/status-shape";
import { PageHeader, PageLead, PageShell, PageTitle, SectionRule } from "@/components/page";
import { CourseLink } from "@/components/tracks/course-link";
import { directionLook } from "@/components/tracks/direction-look";
import { GlyphTile } from "@/components/tracks/glyph-tile";
import { buttonVariants } from "@/components/ui/button";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { Link } from "@/i18n/navigation";
import { pageAlternates } from "@/lib/alternates";
import { islandOrder } from "@/lib/game/islands";
import { trackPath } from "@/lib/tracks";
import { cn } from "@/lib/utils";
import { PLAY_PATH, findWorld, worldDirection, worldPath } from "@/lib/worlds";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("World");

  return {
    title: t("hubTitle"),
    description: t("hubDescription"),
    alternates: pageAlternates(await getLocale(), PLAY_PATH),
  };
}

// The way into the course: the worlds that can be played, the tracks whose worlds are still being
// built (their lessons are in the reference), and the islands' games.
export default async function PlayPage() {
  const locale = await getLocale();
  const t = await getTranslations("World");
  const worlds = worldsIn(locale);
  const waiting = tracksIn(locale).filter((track) => !findWorld(worlds, track.slug));

  return (
    <PageShell className="gap-10">
      <PageHeader folio={t("folio.hub")}>
        <PageTitle>{t("hubTitle")}</PageTitle>
        <PageLead>{t("hubLead")}</PageLead>
      </PageHeader>
      <section aria-label={t("worlds")} className="flex flex-col gap-6">
        <SectionRule index={1} label={t("worlds")} />
        {/* A world that can be played is a large tile, seven columns of twelve; the worlds still
            being built stand beside it, quieter, in the other five. */}
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
          <ul className="flex flex-col gap-4 lg:col-span-7">
            {worlds.map((world) => {
              const { dir, Icon } = directionLook(worldDirection(world));

              return (
                <li
                  key={world.id}
                  className={cn(
                    cardVariants({ surface: "band", interactive: true }),
                    dir,
                    "group reveal flex flex-col gap-5",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <GlyphTile className="size-14 [&_svg]:size-7">
                      <Icon aria-hidden="true" />
                    </GlyphTile>
                    <span aria-hidden="true" className="h-px flex-1 bg-border" />
                    <ArrowRight
                      aria-hidden="true"
                      className="size-5 text-muted-foreground group-hover:text-gilt"
                    />
                  </div>
                  <h2 className="text-heading">
                    {/* The link covers the whole card. */}
                    <CourseLink href={worldPath(world)} className="after:absolute after:inset-0">
                      {world.title}
                    </CourseLink>
                  </h2>
                  <p className="flex-1 leading-7 text-muted-foreground">{world.description}</p>
                  <Chip lead="swatch" className="tabular-nums">
                    {t("levels", { count: world.levels.length })}
                  </Chip>
                </li>
              );
            })}
          </ul>
          <ul className="flex flex-col gap-4 lg:col-span-5">
            {waiting.map((track) => {
              const { dir, Icon } = directionLook(track.id);

              return (
                <li
                  key={track.id}
                  className={cn(
                    cardVariants({ padding: "compact", interactive: true }),
                    dir,
                    "group reveal flex items-start gap-4",
                  )}
                >
                  <GlyphTile className="size-11 [&_svg]:size-5">
                    <Icon aria-hidden="true" />
                  </GlyphTile>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <h2 className="text-base font-semibold">
                      <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
                        {track.title}
                      </CourseLink>
                    </h2>
                    <p className="text-sm leading-6 text-muted-foreground">{t("comingSoonText")}</p>
                    <Chip mark={<StatusShape status="pending" className="size-2.5" />}>
                      {t("comingSoon")}
                    </Chip>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section aria-labelledby="review-title" className="flex flex-col gap-6">
        <SectionRule index={2} label={t("games")} />
        <div
          className={cn(
            cardVariants(),
            "reveal flex flex-col items-start gap-5 sm:flex-row sm:items-center",
          )}
        >
          {/* The four islands, one swatch each: the games are one per direction. */}
          <span aria-hidden="true" className="grid shrink-0 grid-cols-2 gap-1">
            {islandOrder.map((island) => (
              <span key={island} className={cn(directionLook(island).dir, "size-5 bg-dir")} />
            ))}
          </span>
          <div className="flex flex-1 flex-col gap-2">
            <h2 id="review-title" className="text-heading">
              {t("reviewTitle")}
            </h2>
            <p className="leading-7 text-muted-foreground">{t("reviewText")}</p>
          </div>
          <Link href="/game" className={cn(buttonVariants({ size: "touch" }), "shrink-0 px-5")}>
            {t("review")}
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}

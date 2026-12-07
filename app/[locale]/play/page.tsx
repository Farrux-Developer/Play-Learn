import { ArrowRight, Hammer, Map as MapIcon, Trophy } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { CourseLink } from "@/components/tracks/course-link";
import { directionLook } from "@/components/tracks/direction-look";
import { buttonVariants } from "@/components/ui/button";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { Link } from "@/i18n/navigation";
import { pageAlternates } from "@/lib/alternates";
import { trackPath } from "@/lib/tracks";
import { cn } from "@/lib/utils";
import { PLAY_PATH, findWorld, worldPath } from "@/lib/worlds";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("World");

  return {
    title: t("hubTitle"),
    description: t("hubDescription"),
    alternates: pageAlternates(await getLocale(), PLAY_PATH),
  };
}

// The way into the course: the worlds that can be played, the tracks whose worlds are still being
// built (their lessons are in the reference), and the game that reviews finished lessons.
export default async function PlayPage() {
  const locale = await getLocale();
  const t = await getTranslations("World");
  const worlds = worldsIn(locale);
  const waiting = tracksIn(locale).filter((track) => !findWorld(worlds, track.slug));

  return (
    <PageShell>
      <PageHeader aurora>
        <PageTitle>{t("hubTitle")}</PageTitle>
        <PageLead>{t("hubLead")}</PageLead>
      </PageHeader>
      <ProgressSummary />
      <section aria-labelledby="worlds-title" className="flex flex-col gap-5">
        <h2 id="worlds-title" className="text-title font-bold">
          {t("worlds")}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-5">
          {worlds.map((world) => {
            const { dir, Icon } = directionLook(world.id);

            return (
              <li
                key={world.id}
                className={cn(
                  cardVariants({ surface: "wash", interactive: true }),
                  dir,
                  "group reveal flex flex-col gap-4 sm:row-span-3",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-dir text-dir-ink shadow-soft">
                    <Icon aria-hidden="true" className="icon-wiggle size-7" />
                  </span>
                  <MapIcon aria-hidden="true" className="icon-pop size-5 text-muted-foreground" />
                </div>
                <h3 className="text-heading">
                  {/* The link covers the whole card. */}
                  <CourseLink href={worldPath(world)} className="after:absolute after:inset-0">
                    {world.title}
                  </CourseLink>
                </h3>
                <p className="flex-1 leading-7 text-muted-foreground">{world.description}</p>
                <p className="w-fit rounded-full border bg-background px-3 py-1 text-sm font-medium">
                  {t("levels", { count: world.levels.length })}
                </p>
              </li>
            );
          })}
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
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-dir text-dir-ink">
                  <Icon aria-hidden="true" className="icon-wiggle size-5" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-lg">
                      <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
                        {track.title}
                      </CourseLink>
                    </h3>
                    <p className="flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                      <Hammer aria-hidden="true" className="size-3" />
                      {t("comingSoon")}
                    </p>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{t("comingSoonText")}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <section
        aria-labelledby="review-title"
        className={cn(
          cardVariants({ surface: "wash" }),
          "reveal flex flex-col items-start gap-4 dir-game-dev sm:flex-row sm:items-center",
        )}
      >
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-dir text-dir-ink shadow-soft">
          <Trophy aria-hidden="true" className="size-7" />
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <h2 id="review-title" className="text-heading">
            {t("reviewTitle")}
          </h2>
          <p className="leading-7 text-muted-foreground">{t("reviewText")}</p>
        </div>
        <Link href="/game" className={cn(buttonVariants({ size: "touch" }), "group shrink-0 px-5")}>
          {t("review")}
          <ArrowRight aria-hidden="true" className="icon-nudge" />
        </Link>
      </section>
    </PageShell>
  );
}

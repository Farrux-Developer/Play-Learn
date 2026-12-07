import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { cardVariants } from "@/components/card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { CourseLink } from "@/components/tracks/course-link";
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
      <PageHeader>
        <PageTitle>{t("hubTitle")}</PageTitle>
        <PageLead>{t("hubLead")}</PageLead>
      </PageHeader>
      <ProgressSummary />
      <section aria-labelledby="worlds-title" className="flex flex-col gap-4">
        <h2 id="worlds-title" className="text-2xl">
          {t("worlds")}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {worlds.map((world) => (
            <li
              key={world.id}
              className={cn(cardVariants({ interactive: true }), "flex flex-col gap-3")}
            >
              <h3 className="text-xl">
                {/* The link covers the whole card. */}
                <CourseLink href={worldPath(world)} className="after:absolute after:inset-0">
                  {world.title}
                </CourseLink>
              </h3>
              <p className="flex-1 text-sm leading-6 text-muted-foreground">{world.description}</p>
              <p className="text-sm">{t("levels", { count: world.levels.length })}</p>
            </li>
          ))}
          {waiting.map((track) => (
            <li
              key={track.id}
              className={cn(cardVariants({ interactive: true }), "flex flex-col gap-3")}
            >
              <p className="w-fit rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                {t("comingSoon")}
              </p>
              <h3 className="text-xl">
                <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
                  {track.title}
                </CourseLink>
              </h3>
              <p className="flex-1 text-sm leading-6 text-muted-foreground">
                {t("comingSoonText")}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section
        aria-labelledby="review-title"
        className={cn(cardVariants(), "flex flex-col items-start gap-3")}
      >
        <h2 id="review-title" className="text-2xl">
          {t("reviewTitle")}
        </h2>
        <p className="leading-7 text-muted-foreground">{t("reviewText")}</p>
        <Link href="/game" className={buttonVariants({ variant: "outline", size: "touch" })}>
          {t("review")}
        </Link>
      </section>
    </PageShell>
  );
}

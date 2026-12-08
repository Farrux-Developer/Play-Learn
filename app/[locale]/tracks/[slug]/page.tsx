import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cardVariants } from "@/components/card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionLook } from "@/components/tracks/direction-look";
import { LessonState } from "@/components/tracks/lesson-state";
import { TrackProgress } from "@/components/tracks/track-progress";
import { tracksIn } from "@/content";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/alternates";
import { findTrack, lessonPath, lessonRef, trackLessons, trackPath } from "@/lib/tracks";
import { cn } from "@/lib/utils";

// Every language has the same tracks, so one language's list names them all.
export function generateStaticParams() {
  return tracksIn(routing.defaultLocale).map((track) => ({ slug: track.slug }));
}

// A link to this page shows no shell of it first, and `instant = false` says that this is meant.
// A shell is what every address of a route shares, so the page, known only by its address, could
// be in one only as a skeleton: inside a <Suspense> boundary, as a `loading.tsx` makes. React
// would then send each prerendered track as that skeleton too, with the track in a hidden block
// that a script moves in, and without JavaScript there would be nothing to read. The links fetch
// the whole page ahead instead (components/tracks/course-link.tsx).
export const instant = false;

async function find(params: PageProps<"/[locale]/tracks/[slug]">["params"]) {
  const locale = await getLocale();

  return { locale, track: findTrack(tracksIn(locale), (await params).slug) };
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tracks/[slug]">): Promise<Metadata> {
  const { locale, track } = await find(params);
  if (!track) return { title: (await getTranslations("Tracks"))("notFound") };

  return {
    title: track.title,
    description: track.description,
    alternates: pageAlternates(locale, trackPath(track)),
  };
}

export default async function TrackPage({ params }: PageProps<"/[locale]/tracks/[slug]">) {
  const { track } = await find(params);
  if (!track) notFound();
  const t = await getTranslations("Tracks");
  const lessons = trackLessons(track);

  const { dir, Icon } = directionLook(track.id);

  return (
    <PageShell className={cn("gap-10", dir)}>
      <PageHeader
        className={cn(cardVariants({ surface: "wash" }), "gap-4 overflow-hidden sm:gap-5")}
      >
        <Breadcrumbs items={[{ label: t("tracks"), href: "/tracks" }, { label: track.title }]} />
        <div className="flex flex-wrap items-center gap-3">
          <span className="group flex size-14 items-center justify-center rounded-2xl bg-dir text-dir-ink shadow-soft">
            <Icon aria-hidden="true" className="size-7" />
          </span>
          <DifficultyBadge difficulty={track.difficulty} />
        </div>
        <PageTitle>{track.title}</PageTitle>
        <PageLead>{track.description}</PageLead>
        <div className="max-w-md">
          <TrackProgress title={track.title} lessonIds={lessons.map((lesson) => lesson.id)} />
        </div>
      </PageHeader>
      {/* The modules as stations on a line: a numbered dot in the direction's colour each, and the
          line that joins them down the page. */}
      <div className="relative flex flex-col gap-12">
        <span
          aria-hidden="true"
          data-decoration
          className="absolute top-6 bottom-6 left-6 w-px bg-linear-to-b from-dir to-transparent max-sm:hidden"
        />
        {track.modules.map((module, moduleIndex) => (
          <section
            key={module.id}
            aria-labelledby={`${module.id}-title`}
            className="reveal relative flex flex-col gap-4 sm:pl-18"
          >
            {/* Beside the heading on a phone, on the line from a tablet up. */}
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-dir font-heading font-bold text-dir-ink shadow-glow sm:absolute sm:top-0 sm:left-0 sm:size-12 sm:text-lg"
            >
              {moduleIndex + 1}
            </span>
            <div>
              <h2 id={`${module.id}-title`} className="text-heading">
                {t("module", { number: moduleIndex + 1, title: module.title })}
              </h2>
              <p className="mt-1 text-muted-foreground">{module.description}</p>
            </div>
            <ol className="grid gap-3 lg:grid-cols-2">
              {module.lessons.map((lesson) => (
                <li
                  key={lesson.id}
                  className={cn(
                    cardVariants({ padding: "compact", interactive: true }),
                    "group flex flex-col gap-2 pb-12 sm:pb-12",
                  )}
                >
                  <div className="flex min-w-0 gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-muted-foreground tabular-nums"
                    >
                      {lessons.indexOf(lesson) + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold">
                        <CourseLink
                          href={lessonPath(track, lesson)}
                          className="after:absolute after:inset-0"
                        >
                          {lesson.title}
                        </CourseLink>
                      </h3>
                      <p className="text-sm leading-6 text-muted-foreground">{lesson.summary}</p>
                    </div>
                  </div>
                  {/* The time and the state share the card's last line: the time at its left end,
                      the state at its right. */}
                  <span className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 sm:right-5 sm:left-5">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock aria-hidden="true" className="icon-wiggle size-3.5" />
                      {t("minutes", { minutes: lesson.minutes })}
                    </span>
                    <LessonState lesson={lessonRef(lesson)} />
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </PageShell>
  );
}

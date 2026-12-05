import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cardVariants } from "@/components/card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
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

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumbs items={[{ label: t("tracks"), href: "/tracks" }, { label: track.title }]} />
        <DifficultyBadge difficulty={track.difficulty} />
        <PageTitle>{track.title}</PageTitle>
        <PageLead>{track.description}</PageLead>
        <TrackProgress title={track.title} lessonIds={lessons.map((lesson) => lesson.id)} />
      </PageHeader>
      {track.modules.map((module, moduleIndex) => (
        <section key={module.id} aria-labelledby={`${module.id}-title`}>
          <h2 id={`${module.id}-title`} className="text-2xl">
            {t("module", { number: moduleIndex + 1, title: module.title })}
          </h2>
          <p className="mt-1 text-muted-foreground">{module.description}</p>
          <ol className="mt-4 flex flex-col gap-2">
            {module.lessons.map((lesson) => (
              <li
                key={lesson.id}
                className={cn(
                  cardVariants({ padding: "compact", interactive: true }),
                  "flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4",
                )}
              >
                <div className="flex min-w-0 gap-3">
                  <span aria-hidden="true" className="w-6 shrink-0 text-muted-foreground">
                    {lessons.indexOf(lesson) + 1}.
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base">
                      <CourseLink
                        href={lessonPath(track, lesson)}
                        className="after:absolute after:inset-0"
                      >
                        {lesson.title}
                      </CourseLink>
                    </h3>
                    <p className="text-sm leading-6 text-muted-foreground">{lesson.summary}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("minutes", { minutes: lesson.minutes })}
                    </p>
                  </div>
                </div>
                {/* On a phone the state shares the last line of the row, at its right end: a line of
                    its own would stay empty for every lesson not started yet. */}
                <span className="pointer-events-none absolute right-4 bottom-4 sm:static">
                  <LessonState lesson={lessonRef(lesson)} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </PageShell>
  );
}

import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cardVariants } from "@/components/card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { directionStyles } from "@/components/tracks/direction-style";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { FirstStep } from "@/components/tracks/first-step";
import { LessonState } from "@/components/tracks/lesson-state";
import { TrackBand } from "@/components/tracks/track-band";
import { TrackProgress } from "@/components/tracks/track-progress";
import { tracksIn } from "@/content";
import { routing } from "@/i18n/routing";
import { isDirectionId } from "@/lib/content";
import { pageAlternates } from "@/lib/alternates";
import {
  findTrack,
  lessonPath,
  lessonRef,
  trackLessons,
  trackPath,
  trackSteps,
} from "@/lib/tracks";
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
  const style = isDirectionId(track.id) ? directionStyles[track.id] : undefined;

  return (
    <PageShell>
      {/* The top of the page in the direction's colour: the hero's flight lands here. */}
      <div className="relative isolate rounded-xl p-4 sm:p-6">
        {isDirectionId(track.id) && <TrackBand id={track.id} />}
        <PageHeader className="relative">
          <Breadcrumbs items={[{ label: t("tracks"), href: "/tracks" }, { label: track.title }]} />
          <DifficultyBadge difficulty={track.difficulty} />
          <PageTitle>{track.title}</PageTitle>
          <PageLead>{track.description}</PageLead>
          <TrackProgress title={track.title} lessonIds={lessons.map((lesson) => lesson.id)} />
          <FirstStep steps={trackSteps(track)} />
        </PageHeader>
      </div>
      {track.modules.map((module, moduleIndex) => (
        <section
          key={module.id}
          aria-labelledby={`${module.id}-title`}
          className="flex flex-col gap-4"
        >
          <div className="flex items-start gap-4">
            {/* The module's number on a tile of the direction's gradient: a stop on the way. */}
            <span
              aria-hidden="true"
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-lg bg-linear-to-br text-white",
                style?.gradient ?? "from-web-from to-web-to",
              )}
            >
              {/* How far along the track the module stands: a bar for each module, this one and
                  those before it lit. The heading says its number in words. */}
              <svg viewBox="0 0 48 48" className="size-7">
                {track.modules.map((other, index) => {
                  const width = 40 / track.modules.length;

                  return (
                    <rect
                      key={other.id}
                      x={4 + index * width + 2}
                      y={36 - (index + 1) * (24 / track.modules.length)}
                      width={width - 4}
                      height={(index + 1) * (24 / track.modules.length) + 4}
                      rx="2"
                      fill="currentColor"
                      opacity={index <= moduleIndex ? 1 : 0.35}
                    />
                  );
                })}
              </svg>
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 id={`${module.id}-title`} className="text-section text-balance">
                {t("module", { number: moduleIndex + 1, title: module.title })}
              </h2>
              <p className="text-lead text-muted-foreground">{module.description}</p>
            </div>
          </div>
          <ol className="grid gap-3 md:grid-cols-2">
            {module.lessons.map((lesson) => (
              <li
                key={lesson.id}
                data-tilt
                className={cn(
                  cardVariants({ surface: "glass", padding: "compact", interactive: true }),
                  // A module's odd last lesson takes the whole row rather than leave a hole.
                  "flex flex-col gap-3 md:last:odd:col-span-2",
                )}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full border-2 bg-card font-heading text-sm font-bold tabular-nums",
                      style ? [style.border, style.ink] : "text-muted-foreground",
                    )}
                  >
                    {lessons.indexOf(lesson) + 1}
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-lg font-semibold text-balance">
                      <CourseLink
                        href={lessonPath(track, lesson)}
                        className="after:absolute after:inset-0"
                      >
                        {lesson.title}
                      </CourseLink>
                    </h3>
                    <p className="leading-7 text-muted-foreground">{lesson.summary}</p>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pl-13">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                    <Clock aria-hidden="true" className="size-4" />
                    {t("minutes", { minutes: lesson.minutes })}
                  </span>
                  <span className="pointer-events-none">
                    <LessonState lesson={lessonRef(lesson)} />
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </PageShell>
  );
}

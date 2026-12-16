import { Clock } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cardVariants } from "@/components/card";
import { PageColumn, PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { RealmBackground } from "@/components/realm/realm-background";
import { RealmShare } from "@/components/realm/realm-share";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionLook } from "@/components/tracks/direction-look";
import { GlyphTile, StationTile } from "@/components/tracks/glyph-tile";
import { LessonState } from "@/components/tracks/lesson-state";
import { TrackTiles } from "@/components/tracks/track-tiles";
import { tracksIn } from "@/content";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/alternates";
import { realmOf } from "@/lib/realms";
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
  const tr = await getTranslations("Realms");
  const lessons = trackLessons(track);
  const realm = realmOf(track.slug);

  const { dir, Icon } = directionLook(track.id);
  const lastModule = track.modules.length - 1;

  return (
    // The world fills the window first: its picture, sharp, and on it a pane in the theme with the
    // track's name, which the track's card on the catalog travels into. The modules follow in the
    // page's column, over the same world blurred.
    <PageShell realm={realm} className={cn("max-w-none gap-0 px-0 py-0", dir)}>
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end">
        <RealmBackground realm={realm} variant="scene" priority className="-z-10" />
        <PageColumn className="py-10 sm:py-14">
          <PageHeader
            className={cn(
              cardVariants({ surface: "hud", padding: "none" }),
              "max-w-reading gap-4 p-6 text-foreground shadow-lifted sm:gap-5 sm:p-8",
            )}
          >
            <Breadcrumbs
              items={[{ label: t("tracks"), href: "/tracks" }, { label: track.title }]}
            />
            <div className="flex flex-wrap items-center gap-3">
              <GlyphTile className="size-14 [&_svg]:size-7">
                <Icon aria-hidden="true" />
              </GlyphTile>
              <DifficultyBadge difficulty={track.difficulty} />
              {realm && (
                <p className="text-label text-muted-foreground uppercase">
                  {tr("label")} · <span className="text-realm">{tr(`${realm}.place`)}</span>
                </p>
              )}
            </div>
            <RealmShare id={track.slug}>
              <PageTitle>{track.title}</PageTitle>
            </RealmShare>
            <PageLead>{track.description}</PageLead>
            {realm && (
              <p className="text-sm leading-6 text-muted-foreground">{tr(`${realm}.mood`)}</p>
            )}
            {/* The track's progress as tilework: a tile for every lesson, laid once it is finished. */}
            <TrackTiles
              title={track.title}
              modules={track.modules.map((module) => module.lessons.map((lesson) => lesson.id))}
            />
          </PageHeader>
        </PageColumn>
      </section>
      <PageColumn className="gap-10 py-12">
        {/* The modules as stations on a rail: a numbered tile with the direction's band each, and a
          hairline from one station down to the next. */}
        <div className="flex flex-col gap-12">
          {track.modules.map((module, moduleIndex) => (
            <section
              key={module.id}
              aria-labelledby={`${module.id}-title`}
              className="reveal relative flex flex-col gap-4 sm:pl-18"
            >
              {moduleIndex < lastModule && (
                <span
                  aria-hidden="true"
                  data-decoration
                  className="absolute top-12 -bottom-12 left-6 w-px bg-border max-sm:hidden"
                />
              )}
              {/* Beside the heading on a phone, on the rail from a tablet up. */}
              <StationTile
                number={moduleIndex + 1}
                className="size-10 sm:absolute sm:top-0 sm:left-0 sm:size-12 sm:text-lg"
              />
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
                        className="flex size-8 shrink-0 items-center justify-center rounded-sm border text-label text-muted-foreground tabular-nums"
                      >
                        {String(lessons.indexOf(lesson) + 1).padStart(2, "0")}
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
                      the state, a shape and a word, at its right. */}
                    <span className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 sm:right-5 sm:left-5">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                        <Clock aria-hidden="true" className="size-3.5" />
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
      </PageColumn>
    </PageShell>
  );
}

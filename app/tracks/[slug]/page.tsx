import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { LessonState } from "@/components/tracks/lesson-state";
import { TrackProgress } from "@/components/tracks/track-progress";
import { tracks } from "@/content";
import { plural } from "@/lib/plural";
import { findTrack, lessonRef, trackLessons } from "@/lib/tracks";

export function generateStaticParams() {
  return tracks.map((track) => ({ slug: track.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tracks/[slug]">): Promise<Metadata> {
  const track = findTrack(tracks, (await params).slug);

  return track
    ? { title: `${track.title} — Play-Learn`, description: track.description }
    : { title: "Трек не найден — Play-Learn" };
}

export default async function TrackPage({ params }: PageProps<"/tracks/[slug]">) {
  const track = findTrack(tracks, (await params).slug);
  if (!track) notFound();
  const lessons = trackLessons(track);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8">
      <div className="flex flex-col gap-3">
        <Breadcrumbs items={[{ label: "Треки", href: "/tracks" }, { label: track.title }]} />
        <DifficultyBadge difficulty={track.difficulty} />
        <h1 className="text-3xl font-bold sm:text-4xl">{track.title}</h1>
        <p className="max-w-2xl leading-7 text-muted-foreground">{track.description}</p>
        <TrackProgress title={track.title} lessonIds={lessons.map((lesson) => lesson.id)} />
      </div>
      {track.modules.map((module, moduleIndex) => (
        <section key={module.id} aria-labelledby={`${module.id}-title`}>
          <h2 id={`${module.id}-title`} className="text-2xl">
            Модуль {moduleIndex + 1}. {module.title}
          </h2>
          <p className="mt-1 text-muted-foreground">{module.description}</p>
          <ol className="mt-4 flex flex-col gap-2">
            {module.lessons.map((lesson) => (
              <li
                key={lesson.id}
                className="relative flex flex-col gap-1 rounded-xl border bg-card p-4 transition-colors focus-within:border-ring hover:border-primary sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 gap-3">
                  <span aria-hidden="true" className="w-6 shrink-0 text-muted-foreground">
                    {lessons.indexOf(lesson) + 1}.
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base">
                      <Link
                        href={`/tracks/${track.slug}/${lesson.slug}` as Route}
                        className="after:absolute after:inset-0"
                      >
                        {lesson.title}
                      </Link>
                    </h3>
                    <p className="text-sm leading-6 text-muted-foreground">{lesson.summary}</p>
                    <p className="text-xs text-muted-foreground">
                      ≈ {plural(lesson.minutes, ["минута", "минуты", "минут"])}
                    </p>
                  </div>
                </div>
                <span className="pl-9 sm:pl-0">
                  <LessonState lesson={lessonRef(lesson)} />
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}

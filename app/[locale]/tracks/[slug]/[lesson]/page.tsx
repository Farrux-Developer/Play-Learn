import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { LessonCompletion } from "@/components/lesson/lesson-completion";
import { Quiz } from "@/components/lesson/quiz";
import { TaskCard } from "@/components/lesson/task-card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { buttonVariants } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { LessonState } from "@/components/tracks/lesson-state";
import { tracks } from "@/content";
import type { Lesson, Track } from "@/content/schema";
import { plural } from "@/lib/plural";
import {
  findLesson,
  findTrack,
  lessonPath,
  lessonRef,
  trackLessons,
  trackPath,
} from "@/lib/tracks";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return tracks.flatMap((track) =>
    trackLessons(track).map((lesson) => ({ slug: track.slug, lesson: lesson.slug })),
  );
}

// A link to this page shows no shell of it first, by choice: see app/tracks/[slug]/page.tsx.
export const instant = false;

async function find(params: PageProps<"/[locale]/tracks/[slug]/[lesson]">["params"]) {
  const { slug, lesson } = await params;
  const track = findTrack(tracks, slug);
  const found = track && findLesson(track, lesson);

  return track && found ? { track, ...found } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tracks/[slug]/[lesson]">): Promise<Metadata> {
  const found = await find(params);

  return found
    ? { title: `${found.lesson.title} — Play-Learn`, description: found.lesson.summary }
    : { title: "Урок не найден — Play-Learn" };
}

function Neighbour({
  track,
  lesson,
  direction,
}: {
  track: Track;
  lesson: Lesson;
  direction: "previous" | "next";
}) {
  const isNext = direction === "next";

  return (
    <CourseLink
      href={lessonPath(track, lesson)}
      className={cn(
        buttonVariants({ variant: isNext ? "default" : "outline" }),
        "h-auto min-h-11 max-w-full flex-col items-start gap-0 px-4 py-2 whitespace-normal",
        isNext && "ml-auto items-end text-right",
      )}
    >
      <span className="flex items-center gap-1 text-xs">
        {!isNext && <ArrowLeft aria-hidden="true" />}
        {isNext ? "Следующий урок" : "Предыдущий урок"}
        {isNext && <ArrowRight aria-hidden="true" />}
      </span>
      <span>{lesson.title}</span>
    </CourseLink>
  );
}

export default async function LessonPage({ params }: PageProps<"/[locale]/tracks/[slug]/[lesson]">) {
  const found = await find(params);
  if (!found) notFound();
  const { track, module, lesson, number, previous, next } = found;
  const ref = lessonRef(lesson);
  // The theory lives next to the lesson's data and is compiled at build time.
  const { default: Theory } = (await import(
    `@/content/tracks/${track.slug}/${module.slug}/${lesson.slug}.mdx`
  )) as { default: ComponentType };

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumbs
          items={[
            { label: "Треки", href: "/tracks" },
            { label: track.title, href: trackPath(track) },
            { label: module.title },
          ]}
        />
        <PageTitle>{lesson.title}</PageTitle>
        <PageLead>{lesson.summary}</PageLead>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <p>
            Урок {number} из {trackLessons(track).length} · ≈{" "}
            {plural(lesson.minutes, ["минута", "минуты", "минут"])} ·{" "}
            {plural(lesson.tasks.length, ["задание", "задания", "заданий"])} · тест из 5 вопросов
          </p>
          <LessonState lesson={ref} />
        </div>
      </PageHeader>
      {/* Text that is read at length keeps a narrower column; the tasks below use the full width
          for their editors. */}
      <article aria-label="Теория" className="max-w-reading">
        <Theory />
      </article>
      <section aria-labelledby="practice-title" className="flex flex-col gap-4">
        <h2 id="practice-title" className="text-2xl">
          Практика
        </h2>
        {lesson.tasks.map((task, index) => (
          <TaskCard key={task.id} lesson={ref} task={task} number={index + 1} />
        ))}
      </section>
      <section aria-labelledby="quiz-title" className="flex flex-col gap-4">
        <h2 id="quiz-title" className="text-2xl">
          Тест
        </h2>
        <Quiz key={lesson.id} lesson={ref} quiz={lesson.quiz} />
      </section>
      <LessonCompletion lesson={ref} />
      <nav aria-label="Соседние уроки" className="flex flex-wrap justify-between gap-3">
        {previous && <Neighbour track={track} lesson={previous} direction="previous" />}
        {next && <Neighbour track={track} lesson={next} direction="next" />}
      </nav>
    </PageShell>
  );
}

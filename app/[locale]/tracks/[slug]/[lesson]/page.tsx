import { ArrowLeft, ArrowRight, ListChecks, SquareTerminal } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import { LessonCompletion } from "@/components/lesson/lesson-completion";
import { Quiz } from "@/components/lesson/quiz";
import { TaskCard } from "@/components/lesson/task-card";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { LessonState } from "@/components/tracks/lesson-state";
import { buttonVariants } from "@/components/ui/button";
import { tracksIn } from "@/content";
import type { Lesson, Track } from "@/content/schema";
import { lessonNamespaces } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/alternates";
import {
  findLesson,
  findTrack,
  lessonPath,
  lessonRef,
  trackLessons,
  trackPath,
} from "@/lib/tracks";
import { cn } from "@/lib/utils";

// Every language has the same lessons, so one language's list names them all.
export function generateStaticParams() {
  return tracksIn(routing.defaultLocale).flatMap((track) =>
    trackLessons(track).map((lesson) => ({ slug: track.slug, lesson: lesson.slug })),
  );
}

// A link to this page shows no shell of it first, by choice: see app/[locale]/tracks/[slug]/page.tsx.
export const instant = false;

async function find(params: PageProps<"/[locale]/tracks/[slug]/[lesson]">["params"]) {
  const { slug, lesson } = await params;
  const locale = await getLocale();
  const track = findTrack(tracksIn(locale), slug);
  const found = track && findLesson(track, lesson);

  return track && found ? { locale, track, ...found } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/tracks/[slug]/[lesson]">): Promise<Metadata> {
  const found = await find(params);
  if (!found) return { title: (await getTranslations("Lesson"))("notFound") };

  return {
    title: found.lesson.title,
    description: found.lesson.summary,
    alternates: pageAlternates(found.locale, lessonPath(found.track, found.lesson)),
  };
}

// The icon before a section's heading, on a tile of a direction's gradient.
function SectionTile({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-linear-to-br text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Neighbour({
  track,
  lesson,
  label,
  direction,
}: {
  track: Track;
  lesson: Lesson;
  // "Previous lesson" or "Next lesson".
  label: string;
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
      <span className="flex items-center gap-1 text-sm">
        {!isNext && <ArrowLeft aria-hidden="true" />}
        {label}
        {isNext && <ArrowRight aria-hidden="true" />}
      </span>
      <span>{lesson.title}</span>
    </CourseLink>
  );
}

export default async function LessonPage({
  params,
}: PageProps<"/[locale]/tracks/[slug]/[lesson]">) {
  const found = await find(params);
  if (!found) notFound();
  const { locale, track, module, lesson, number, previous, next } = found;
  const t = await getTranslations("Lesson");
  const tracksLabel = (await getTranslations("Tracks"))("tracks");
  const ref = lessonRef(lesson);
  // The theory lives next to the lesson's data and is compiled at build time.
  const { default: Theory } = (await import(
    `@/content/${locale}/${track.slug}/${module.slug}/${lesson.slug}.mdx`
  )) as { default: ComponentType };

  return (
    <PageShell>
      <PageHeader>
        <Breadcrumbs
          items={[
            { label: tracksLabel, href: "/tracks" },
            { label: track.title, href: trackPath(track) },
            { label: module.title },
          ]}
        />
        <PageTitle>{lesson.title}</PageTitle>
        <PageLead>{lesson.summary}</PageLead>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="rounded-full border bg-card/70 px-3 py-1 text-sm font-medium text-muted-foreground">
            {t("meta", {
              number,
              total: trackLessons(track).length,
              minutes: lesson.minutes,
              tasks: lesson.tasks.length,
              questions: lesson.quiz.length,
            })}
          </p>
          <LessonState lesson={ref} />
        </div>
      </PageHeader>
      {/* Text that is read at length keeps a narrower column; the tasks below use the full width
          for their editors. */}
      <article aria-label={t("theory")} className="max-w-reading">
        <Theory />
      </article>
      {/* The words of the tasks, the checks and the quiz reach the browser with this page only. */}
      <PageMessages namespaces={lessonNamespaces}>
        <section aria-labelledby="practice-title" className="flex flex-col gap-4">
          <h2 id="practice-title" className="flex items-center gap-3 text-section">
            <SectionTile className="from-web-from to-web-to">
              <SquareTerminal className="size-5" />
            </SectionTile>
            {t("practice")}
          </h2>
          {lesson.tasks.map((task, index) => (
            <TaskCard key={task.id} lesson={ref} task={task} number={index + 1} />
          ))}
        </section>
        <section aria-labelledby="quiz-title" className="flex flex-col gap-4">
          <h2 id="quiz-title" className="flex items-center gap-3 text-section">
            <SectionTile className="from-ai-from to-ai-to">
              <ListChecks className="size-5" />
            </SectionTile>
            {t("quizTitle")}
          </h2>
          <Quiz key={lesson.id} lesson={ref} quiz={lesson.quiz} />
        </section>
        <LessonCompletion lesson={ref} />
      </PageMessages>
      <nav aria-label={t("neighbours")} className="flex flex-wrap justify-between gap-3">
        {previous && (
          <Neighbour track={track} lesson={previous} label={t("previous")} direction="previous" />
        )}
        {next && <Neighbour track={track} lesson={next} label={t("next")} direction="next" />}
      </nav>
    </PageShell>
  );
}

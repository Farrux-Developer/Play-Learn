import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { RichLine } from "@/components/lesson/rich-text";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { PageMessages } from "@/components/page-messages";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { LevelPlayer } from "@/components/world/level-player";
import { LevelText } from "@/components/world/level-text";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { worldNamespaces } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { realmOf } from "@/lib/realms";
import { pageAlternates } from "@/lib/alternates";
import { findLessonById, lessonPath } from "@/lib/tracks";
import {
  PLAY_PATH,
  findLevel,
  findWorld,
  levelPath,
  worldDirection,
  worldPath,
} from "@/lib/worlds";

// Every language has the same levels, so one language's list names them all.
export function generateStaticParams() {
  return worldsIn(routing.defaultLocale).flatMap((world) =>
    world.levels.map((level) => ({ world: world.slug, level: level.slug })),
  );
}

// A link to this page shows no shell of it first, by choice: see app/[locale]/tracks/[slug]/page.tsx.
export const instant = false;

async function find(params: PageProps<"/[locale]/play/[world]/[level]">["params"]) {
  const { world: worldSlug, level: levelSlug } = await params;
  const locale = await getLocale();
  const world = findWorld(worldsIn(locale), worldSlug);
  const found = world && findLevel(world, levelSlug);

  return world && found ? { locale, world, ...found } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/play/[world]/[level]">): Promise<Metadata> {
  const found = await find(params);
  if (!found) return { title: (await getTranslations("World"))("levelNotFound") };

  return {
    title: found.level.title,
    description: found.level.goal.replaceAll("`", ""),
    alternates: pageAlternates(found.locale, levelPath(found.world, found.level)),
  };
}

// A level: the mentor's short theory, then the tasks, solved by acting on the scene.
export default async function LevelPage({ params }: PageProps<"/[locale]/play/[world]/[level]">) {
  const found = await find(params);
  if (!found) notFound();
  const { locale, world, level, number, next } = found;
  const t = await getTranslations("World");
  const lesson = findLessonById(tracksIn(locale), level.lessonId);

  return (
    <PageShell realm={realmOf(worldDirection(world))}>
      <PageHeader folio={t("folio.level")} index={number}>
        <Breadcrumbs
          items={[
            { label: t("folio.hub"), href: PLAY_PATH },
            { label: world.title, href: worldPath(world) },
            { label: t("levelNumber", { number }) },
          ]}
        />
        <PageTitle>{level.title}</PageTitle>
        <PageLead>
          <RichLine text={level.goal} />
        </PageLead>
        {/* In the header, above the player: the player changes height as it starts, and nothing
            below it may move. */}
        {lesson && (
          <p>
            <CourseLink
              href={lessonPath(lesson.track, lesson.lesson)}
              className="inline-flex min-h-11 items-center gap-2 text-sm underline decoration-wood underline-offset-4"
            >
              <BookOpen aria-hidden="true" className="size-4" />
              {t("reference", { title: lesson.lesson.title })}
            </CourseLink>
          </p>
        )}
      </PageHeader>
      {/* The words of the player, the editor and the checks reach the browser with this page
          only. */}
      <PageMessages namespaces={worldNamespaces}>
        <LevelPlayer
          level={level}
          direction={worldDirection(world)}
          onward={
            next ? { title: next.title, href: levelPath(world, next) } : { href: worldPath(world) }
          }
        >
          <LevelText level={level} />
        </LevelPlayer>
      </PageMessages>
    </PageShell>
  );
}

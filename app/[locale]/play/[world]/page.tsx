import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { cardVariants } from "@/components/card";
import { directionLook } from "@/components/tracks/direction-look";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { RichLine } from "@/components/lesson/rich-text";
import { Breadcrumbs } from "@/components/tracks/breadcrumbs";
import { CourseLink } from "@/components/tracks/course-link";
import { LazyWorldMap } from "@/components/world/lazy-world-map";
import { MapLevelState } from "@/components/world/level-states";
import { worldsIn } from "@/content/worlds";
import { routing } from "@/i18n/routing";
import { pageAlternates } from "@/lib/alternates";
import { cn } from "@/lib/utils";
import { PLAY_PATH, findWorld, levelPath, worldPath } from "@/lib/worlds";

// Every language has the same worlds, so one language's list names them all.
export function generateStaticParams() {
  return worldsIn(routing.defaultLocale).map((world) => ({ world: world.slug }));
}

// A link to this page shows no shell of it first, by choice: see app/[locale]/tracks/[slug]/page.tsx.
export const instant = false;

async function find(params: PageProps<"/[locale]/play/[world]">["params"]) {
  const locale = await getLocale();

  return { locale, world: findWorld(worldsIn(locale), (await params).world) };
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/play/[world]">): Promise<Metadata> {
  const { locale, world } = await find(params);
  if (!world) return { title: (await getTranslations("World"))("worldNotFound") };

  return {
    title: world.title,
    description: world.description,
    alternates: pageAlternates(locale, worldPath(world)),
  };
}

// The map of a world: its islands as a picture, and its levels in order, each with its state.
export default async function WorldPage({ params }: PageProps<"/[locale]/play/[world]">) {
  const { world } = await find(params);
  if (!world) notFound();
  const t = await getTranslations("World");
  const levelIds = world.levels.map((level) => level.id);
  const labels = { won: t("map.won"), next: t("map.next") };

  return (
    <PageShell>
      <PageHeader aurora>
        <Breadcrumbs items={[{ label: t("hubTitle"), href: PLAY_PATH }, { label: world.title }]} />
        <PageTitle>{world.title}</PageTitle>
        <PageLead>{world.description}</PageLead>
      </PageHeader>
      <LazyWorldMap levelIds={levelIds} />
      {/* The levels as stations on a path: a numbered stop in the world's colour each. */}
      <div className={cn(directionLook(world.id).dir, "relative")}>
        <span
          aria-hidden="true"
          data-decoration
          className="absolute top-8 bottom-8 left-8 w-0.5 -translate-x-1/2 bg-linear-to-b from-dir to-transparent sm:left-10"
        />
        <ol aria-label={t("mapLabel")} className="relative flex flex-col gap-3">
          {world.levels.map((level, index) => (
            <li
              key={level.id}
              className={cn(
                cardVariants({ padding: "compact", interactive: true }),
                "group reveal flex items-start gap-3 sm:gap-4",
              )}
            >
              <span
                aria-hidden="true"
                className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-dir font-heading text-sm font-bold text-dir-ink shadow-soft sm:size-10 sm:text-base"
              >
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <h2 className="text-lg">
                    <CourseLink
                      href={levelPath(world, level)}
                      className="after:absolute after:inset-0"
                    >
                      {level.title}
                    </CourseLink>
                  </h2>
                  <MapLevelState levelIds={levelIds} index={index} labels={labels} />
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  <RichLine text={level.goal} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </PageShell>
  );
}

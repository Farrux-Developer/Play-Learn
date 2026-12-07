import { ArrowRight, Map, Trophy } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { cardVariants } from "@/components/card";
import { BentoCell, BentoGrid } from "@/components/fx/bento";
import { Marquee } from "@/components/fx/marquee";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { TextReveal } from "@/components/fx/text-reveal";
import { WaveDivider } from "@/components/fx/wave-divider";
import { HeroSection } from "@/components/hero/hero-section";
import { PageShell } from "@/components/page";
import { ProgressSummary } from "@/components/progress/progress-summary";
import { LazyProgressScene } from "@/components/three/lazy-progress-scene";
import { CourseLink } from "@/components/tracks/course-link";
import { TrackList } from "@/components/tracks/track-list";
import { tracksIn } from "@/content";
import { worldsIn } from "@/content/worlds";
import { pageAlternates } from "@/lib/alternates";
import { courseXp, trackLessons } from "@/lib/tracks";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

const marqueeDots: Record<string, string> = {
  web: "dir-web",
  ai: "dir-ai",
  backend: "dir-backend",
  "game-dev": "dir-game-dev",
};

// A cell of the bento that leads to one of the ways to learn: the whole card is the link.
function WayCard({
  href,
  dir,
  Icon,
  title,
  children,
}: {
  href: "/play" | "/game";
  dir: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        cardVariants({ surface: "wash", interactive: true }),
        "group flex h-full flex-col gap-3",
        dir,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-dir text-dir-ink shadow-soft">
        <Icon aria-hidden="true" className="icon-wiggle size-5" />
      </span>
      <h3 className="text-heading">
        <CourseLink href={href} className="after:absolute after:inset-0">
          {title}
        </CourseLink>
      </h3>
      <p className="flex-1 text-sm leading-6 text-muted-foreground">{children}</p>
      <ArrowRight aria-hidden="true" className="icon-nudge size-5 text-muted-foreground" />
    </div>
  );
}

export default async function Home() {
  const t = await getTranslations("Home");
  const locale = await getLocale();
  const tracks = tracksIn(locale);
  const lessons = tracks.flatMap((track) =>
    trackLessons(track).map((lesson) => ({ track, lesson })),
  );

  return (
    <PageShell className="gap-10 sm:gap-14">
      {/* A reading page: the wheel scrolls smoothly, once the visitor shows interest. */}
      <SmoothScroll />
      <HeroSection />
      <WaveDivider className="-my-4 sm:-my-8" />
      <section aria-labelledby="ways-title" className="flex flex-col gap-6">
        <TextReveal id="ways-title" text={t("choose")} className="text-title" />
        <BentoGrid>
          <BentoCell cols={2} rows={2}>
            <LazyProgressScene courseXp={courseXp(tracks, worldsIn(locale))} />
          </BentoCell>
          <BentoCell cols={2} rows={2}>
            <ProgressSummary />
          </BentoCell>
          <BentoCell cols={2}>
            <WayCard href="/play" dir="dir-web" Icon={Map} title={t("playTitle")}>
              {t("playText")}
            </WayCard>
          </BentoCell>
          <BentoCell cols={2}>
            <WayCard href="/game" dir="dir-game-dev" Icon={Trophy} title={t("gameTitle")}>
              {t("gameText")}
            </WayCard>
          </BentoCell>
        </BentoGrid>
      </section>
      <section aria-labelledby="tracks-title" className="flex flex-col gap-6">
        <TextReveal id="tracks-title" text={t("tracks")} className="text-title" />
        <TrackList tracks={tracks} headingLevel="h3" />
      </section>
      <Marquee label={t("topics")} className="-mx-4 py-2">
        {lessons.map(({ track, lesson }) => (
          // A chip, not a link: sixty more stops for Tab would only stand between the visitor
          // and the rest of the page. The tracks above lead to the lessons.
          <li
            key={lesson.id}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm whitespace-nowrap shadow-soft",
              marqueeDots[track.id],
            )}
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-dir" />
            {lesson.title}
          </li>
        ))}
      </Marquee>
    </PageShell>
  );
}

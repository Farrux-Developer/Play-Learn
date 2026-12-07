import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { TiltCard } from "@/components/fx/tilt-card";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionLook } from "@/components/tracks/direction-look";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { trackLessons, trackPath, trackSummary } from "@/lib/tracks";
import { cn } from "@/lib/utils";

// The bento's rhythm: wide, narrow, narrow, wide. On a desktop the four cards zigzag over two rows
// of six columns; on a tablet they pair up, on a phone they stack.
const spans = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-4"] as const;

function TrackCard({
  track,
  headingLevel,
  span,
}: {
  track: Track;
  headingLevel: "h2" | "h3";
  span: string;
}) {
  const t = useTranslations("Tracks");
  const Heading = headingLevel;
  const summary = trackSummary(track);
  const hours = Math.max(1, Math.round(summary.minutes / 60));
  const { dir, Icon } = directionLook(track.id);

  return (
    <TiltCard
      className={cn(
        cardVariants({ surface: "wash", interactive: true }),
        "group reveal flex min-w-0 flex-col gap-4",
        dir,
        span,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-dir text-dir-ink shadow-soft">
          <Icon aria-hidden="true" className="icon-wiggle size-6" />
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-col gap-2">
        <DifficultyBadge difficulty={track.difficulty} />
        <Heading className="text-heading">
          {/* The link covers the whole card. */}
          <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
            {track.title}
          </CourseLink>
        </Heading>
      </div>
      <p className="flex-1 text-sm leading-6 text-muted-foreground">{track.description}</p>
      <p className="text-sm font-medium">
        {t("summary", { modules: summary.modules, lessons: summary.lessons, hours })}
      </p>
      <TrackProgress
        title={track.title}
        lessonIds={trackLessons(track).map((lesson) => lesson.id)}
      />
    </TiltCard>
  );
}

export function TrackList({
  tracks,
  headingLevel = "h2",
}: {
  tracks: readonly Track[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-6">
      {tracks.map((track, index) => (
        <TrackCard
          key={track.id}
          track={track}
          headingLevel={headingLevel}
          span={spans[index % spans.length] ?? "lg:col-span-3"}
        />
      ))}
    </ul>
  );
}

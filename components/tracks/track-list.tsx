import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionLook } from "@/components/tracks/direction-look";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { trackLessons, trackPath, trackSummary } from "@/lib/tracks";
import { cn } from "@/lib/utils";

type TrackCardProps = {
  track: Track;
  // The track's place in the list, counted from 1: its folio, "01".
  number: number;
  headingLevel: "h2" | "h3";
};

function TrackCard({ track, number, headingLevel }: TrackCardProps) {
  const t = useTranslations("Tracks");
  const Heading = headingLevel;
  const summary = trackSummary(track);
  const hours = Math.max(1, Math.round(summary.minutes / 60));
  const { dir, Icon } = directionLook(track.id);

  return (
    // A tile with its direction's band across the top. The whole tile is the link to the track:
    // its border turns gilt and it rises by 2 px, and nothing else moves.
    <li
      className={cn(
        cardVariants({ surface: "band", interactive: true }),
        "group reveal flex min-w-0 flex-col gap-4",
        dir,
      )}
    >
      {/* The folio, the direction's glyph, and the arrow that turns gilt with the border. */}
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-label text-muted-foreground tabular-nums">
          {String(number).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <Icon aria-hidden="true" className="size-6 text-dir-ink" />
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 text-muted-foreground group-hover:text-gilt"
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
    </li>
  );
}

// The four tracks as four equal tiles: a row of four on a desktop, two by two on a tablet, one
// column on a phone.
export function TrackList({
  tracks,
  headingLevel = "h2",
}: {
  tracks: readonly Track[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {tracks.map((track, index) => (
        <TrackCard key={track.id} track={track} number={index + 1} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}

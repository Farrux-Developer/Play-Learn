import { cardVariants } from "@/components/card";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { plural } from "@/lib/plural";
import { trackLessons, trackPath, trackSummary } from "@/lib/tracks";
import { cn } from "@/lib/utils";

function TrackCard({ track, headingLevel }: { track: Track; headingLevel: "h2" | "h3" }) {
  const Heading = headingLevel;
  const summary = trackSummary(track);
  const hours = Math.max(1, Math.round(summary.minutes / 60));

  return (
    <li className={cn(cardVariants({ interactive: true }), "flex flex-col gap-3")}>
      <DifficultyBadge difficulty={track.difficulty} />
      <Heading className="text-xl">
        {/* The link covers the whole card. */}
        <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
          {track.title}
        </CourseLink>
      </Heading>
      <p className="flex-1 text-sm leading-6 text-muted-foreground">{track.description}</p>
      <p className="text-sm">
        {plural(summary.modules, ["модуль", "модуля", "модулей"])} ·{" "}
        {plural(summary.lessons, ["урок", "урока", "уроков"])} · примерно{" "}
        {plural(hours, ["час", "часа", "часов"])}
      </p>
      <TrackProgress
        title={track.title}
        lessonIds={trackLessons(track).map((lesson) => lesson.id)}
      />
    </li>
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
    <ul className="grid gap-4 sm:grid-cols-2">
      {tracks.map((track) => (
        <TrackCard key={track.id} track={track} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}

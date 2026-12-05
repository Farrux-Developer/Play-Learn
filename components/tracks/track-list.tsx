import type { Route } from "next";
import Link from "next/link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { plural } from "@/lib/plural";
import { trackLessons, trackSummary } from "@/lib/tracks";

function TrackCard({ track, headingLevel }: { track: Track; headingLevel: "h2" | "h3" }) {
  const Heading = headingLevel;
  const summary = trackSummary(track);
  const hours = Math.max(1, Math.round(summary.minutes / 60));

  return (
    <li className="relative flex flex-col gap-3 rounded-xl border bg-card p-4 text-card-foreground transition-colors focus-within:border-ring hover:border-primary sm:p-5">
      <DifficultyBadge difficulty={track.difficulty} />
      <Heading className="text-xl">
        {/* The link covers the whole card. */}
        <Link href={`/tracks/${track.slug}` as Route} className="after:absolute after:inset-0">
          {track.title}
        </Link>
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

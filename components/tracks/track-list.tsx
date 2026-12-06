import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { DirectionIcon } from "@/components/direction-icon";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionStyles } from "@/components/tracks/direction-style";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { isDirectionId } from "@/lib/content";
import { trackLessons, trackPath, trackSummary } from "@/lib/tracks";
import { cn } from "@/lib/utils";

// A track as a card in its direction's colour, as its island has in the hero: a band of its
// gradient with its icon, its modules as the numbered steps of a path, and how far the learner has
// come. The card is glass over the page, with a border in the same gradient, and tilts toward the
// pointer.
function TrackCard({ track, headingLevel }: { track: Track; headingLevel: "h2" | "h3" }) {
  const t = useTranslations("Tracks");
  const Heading = headingLevel;
  const summary = trackSummary(track);
  const hours = Math.max(1, Math.round(summary.minutes / 60));
  const id = isDirectionId(track.id) ? track.id : undefined;
  const style = id ? directionStyles[id] : undefined;

  return (
    <li
      data-direction={track.id}
      data-tilt
      className={cn(
        cardVariants({
          surface: "glass",
          padding: "none",
          direction: id ?? "none",
          interactive: true,
        }),
        "flex flex-col overflow-hidden",
      )}
    >
      {/* The band: the direction's gradient and its icon on a pane of light. It holds no text, so
          its colours need no contrast. */}
      <div
        aria-hidden="true"
        className={cn(
          "relative flex h-24 items-end justify-between bg-linear-to-br px-5 pb-4",
          style?.gradient ?? "from-primary to-secondary",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-lg bg-white/20 text-white ring-1 ring-white/30">
          {id && <DirectionIcon id={id} className="size-7" />}
        </span>
        {/* Rings of light spreading from the corner, like the island's glow. */}
        <svg
          viewBox="0 0 120 96"
          className="absolute top-0 right-0 h-full text-white/25"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="120" cy="0" r="30" />
          <circle cx="120" cy="0" r="56" />
          <circle cx="120" cy="0" r="84" />
        </svg>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-2">
          <DifficultyBadge difficulty={track.difficulty} />
          <Heading className="text-subhead">
            {/* The link covers the whole card. */}
            <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
              {track.title}
            </CourseLink>
          </Heading>
          <p className="leading-7 text-muted-foreground">{track.description}</p>
        </div>
        <ol aria-label={t("path", { title: track.title })} className="flex flex-1 flex-col">
          {track.modules.map((module, index) => (
            <li key={module.id} className="flex gap-3">
              {/* A numbered stop for each module on a line that joins them: the path. */}
              <span aria-hidden="true" className="flex w-6 flex-col items-center">
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border-2 bg-card font-heading text-xs font-bold",
                    style ? cn(style.border, style.ink) : "border-primary",
                  )}
                >
                  {index + 1}
                </span>
                {index < track.modules.length - 1 && <span className="w-px flex-1 bg-border" />}
              </span>
              <span className="pt-0.5 pb-3 font-medium">{module.title}</span>
            </li>
          ))}
        </ol>
        <p className={cn("font-medium", style?.ink)}>
          {t("summary", { modules: summary.modules, lessons: summary.lessons, hours })}
        </p>
        <TrackProgress
          title={track.title}
          lessonIds={trackLessons(track).map((lesson) => lesson.id)}
          fill={cn("bg-linear-to-r", style?.gradient ?? "from-primary to-secondary")}
        />
      </div>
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
    <ul className="grid gap-5 sm:grid-cols-2">
      {tracks.map((track) => (
        <TrackCard key={track.id} track={track} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}

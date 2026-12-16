import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { cardVariants } from "@/components/card";
import { RealmBackground } from "@/components/realm/realm-background";
import { RealmShare } from "@/components/realm/realm-share";
import { CourseLink } from "@/components/tracks/course-link";
import { DifficultyBadge } from "@/components/tracks/difficulty-badge";
import { directionLook } from "@/components/tracks/direction-look";
import { TrackProgress } from "@/components/tracks/track-progress";
import type { Track } from "@/content/schema";
import { realmOf } from "@/lib/realms";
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
  const realm = realmOf(track.slug);

  return (
    // A pane of glass with its world's band across the top and a window onto the world. The whole
    // pane is the link to the track: its edge takes the world's accent and it rises by 4 px. Its
    // name travels into the head of the track's page (RealmShare).
    <li
      data-realm={realm}
      className={cn(
        cardVariants({ surface: "band", interactive: true }),
        "group reveal flex min-w-0 flex-col gap-4",
        dir,
      )}
    >
      {/* A window onto the world: its picture, sharp, with the night gathering at its foot. */}
      <div className="relative isolate aspect-[16/10] overflow-hidden rounded-sm">
        <RealmBackground
          realm={realm}
          variant="scene"
          sizes="(min-width: 1280px) 18rem, (min-width: 640px) 50vw, 100vw"
        />
      </div>
      {/* The folio, the direction's glyph, and the arrow that turns wood with the border. */}
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-label text-muted-foreground tabular-nums">
          {String(number).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <Icon aria-hidden="true" className="size-6 text-dir-ink" />
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 text-muted-foreground group-hover:text-wood"
        />
      </div>
      <div className="flex flex-col gap-2">
        <DifficultyBadge difficulty={track.difficulty} />
        <Heading className="text-xl">
          {/* The link covers the whole card. */}
          <CourseLink href={trackPath(track)} className="after:absolute after:inset-0">
            <RealmShare id={track.slug}>
              <span>{track.title}</span>
            </RealmShare>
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

// The four tracks as four equal panes: a row of four on a wide screen, two by two on a laptop and
// a tablet, one column on a phone.
export function TrackList({
  tracks,
  headingLevel = "h2",
}: {
  tracks: readonly Track[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {tracks.map((track, index) => (
        <TrackCard key={track.id} track={track} number={index + 1} headingLevel={headingLevel} />
      ))}
    </ul>
  );
}

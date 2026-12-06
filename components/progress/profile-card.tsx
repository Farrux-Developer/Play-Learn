"use client";

import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useSyncExternalStore } from "react";
import { cardVariants } from "@/components/card";
import { DirectionIcon } from "@/components/direction-icon";
import { ProgressBar } from "@/components/progress/progress-bar";
import { LazyProgressScene } from "@/components/three/lazy-progress-scene";
import { directionStyles } from "@/components/tracks/direction-style";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { useLearnerStats } from "@/hooks/use-learner";
import { Link } from "@/i18n/navigation";
import type { DirectionId } from "@/lib/content";
import { rankForLevel } from "@/lib/progress/rank";
import { isSoundOn, setSoundOn, subscribeSound } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { useProgressStore } from "@/store/progress-store";

export type ProfileDirection = {
  id: DirectionId;
  title: string;
  href: string;
  lessonIds: string[];
};

type ProfileCardProps = {
  courseXp: number;
  directions: ProfileDirection[];
  // Where a learner who has done nothing yet starts: the first task of the first track.
  firstTaskHref: string;
};

// The circle around the avatar: how far the learner is into the current level.
const RING = { radius: 46, stroke: 5 } as const;
const CIRCUMFERENCE = 2 * Math.PI * RING.radius;

// The learner at a glance, in place of a picture: the crystal of their experience as an avatar in
// a ring of their level, their rank, how far they are in each direction, and the way on. The
// numbers keep their places until saved progress is read.
export function ProfileCard({ courseXp, directions, firstTaskHref }: ProfileCardProps) {
  const t = useTranslations("Progress");
  const stats = useLearnerStats();
  const isHydrated = useHydrated(useProgressStore);
  const completed = useProgressStore((state) => state.completedLessons);
  const gradientId = useId();
  const soundOn = useSyncExternalStore(subscribeSound, isSoundOn, () => false);

  const progress = directions.map((direction) => ({
    ...direction,
    done: isHydrated ? direction.lessonIds.filter((id) => Object.hasOwn(completed, id)).length : 0,
  }));
  // The way on: the direction with the most done, or the very first task.
  const leading = progress.reduce<(typeof progress)[number] | undefined>(
    (best, direction) => (direction.done > (best?.done ?? 0) ? direction : best),
    undefined,
  );
  const ratio = stats?.ratio ?? 0;

  return (
    <section
      aria-labelledby="profile-title"
      className={cn(
        cardVariants({ surface: "glass", direction: "ai" }),
        "flex flex-col gap-6 overflow-hidden",
      )}
    >
      <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        {/* The avatar: the crystal in a ring that fills toward the next level. */}
        <div className="relative size-36 shrink-0">
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="absolute inset-0 size-full -rotate-90"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--web-from)" />
                <stop offset="100%" stopColor="var(--ai-to)" />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r={RING.radius}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={RING.stroke}
            />
            <circle
              cx="50"
              cy="50"
              r={RING.radius}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={RING.stroke}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}
              className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none"
            />
          </svg>
          <LazyProgressScene
            courseXp={courseXp}
            className="absolute inset-3 rounded-full bg-linear-to-b from-sky-top to-sky-horizon"
          />
          <div className="absolute -bottom-1 left-1/2 flex min-w-11 -translate-x-1/2 items-center justify-center rounded-full border bg-card px-2 py-0.5 font-heading text-sm font-bold tabular-nums">
            {stats ? (
              <>
                <span className="sr-only">{t("level", { level: stats.level })}</span>
                <span aria-hidden="true">{stats.level}</span>
              </>
            ) : (
              <Skeleton className="h-5 w-6" />
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="profile-title" className="font-sans text-base font-medium text-muted-foreground">
            {t("profileTitle")}
          </h2>
          <div className="font-heading text-section font-bold text-ai-ink">
            {stats ? t(`rank.${rankForLevel(stats.level)}`) : <Skeleton className="h-8 w-40" />}
          </div>
          <p className="min-h-7 text-lg font-medium tabular-nums">
            {stats && `${t("level", { level: stats.level })} · ${t("xp", { xp: stats.xp })}`}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-sans text-base font-semibold">{t("directionsLabel")}</h3>
        <ul className="flex flex-col gap-3">
          {progress.map(({ id, title, lessonIds, done }) => {
            const style = directionStyles[id];

            return (
              <li key={id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg border bg-card",
                    style.icon,
                  )}
                >
                  <DirectionIcon id={id} className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {/* Not a link: the track cards above already lead to each direction, and the
                      button below leads on. */}
                  <span className="font-medium text-balance">{title}</span>
                  <ProgressBar
                    label={t("directionProgress", { title, done, total: lessonIds.length })}
                    value={done}
                    max={lessonIds.length}
                    fill={cn("bg-linear-to-r", style.gradient)}
                    className="h-1.5"
                  />
                </span>
                <span className="shrink-0 text-sm font-semibold text-muted-foreground tabular-nums">
                  {done}/{lessonIds.length}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={leading ? leading.href : firstTaskHref}
          className={cn(
            buttonVariants({ size: "touch" }),
            "rounded-full px-5 text-base whitespace-normal",
          )}
        >
          {leading ? t("continue") : t("startFirst")}
          <ArrowRight aria-hidden="true" />
        </Link>
        {/* Sounds are off until the learner turns them on. */}
        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={() => {
            setSoundOn(!soundOn);
          }}
          className={cn(
            buttonVariants({ variant: "outline", size: "touch" }),
            "rounded-full text-base",
          )}
        >
          {soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
          {t("sound")}
          <span
            aria-hidden="true"
            className={cn(
              "relative ml-1 h-5 w-9 rounded-full transition-colors",
              soundOn ? "bg-primary" : "bg-muted-foreground/40",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition-transform motion-reduce:transition-none",
                soundOn && "translate-x-4",
              )}
            />
          </span>
        </button>
      </div>
    </section>
  );
}

import { useEffect, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  getNextRecommendedLesson,
  getTrackCompletion,
  LESSON_SUMMARIES,
  LESSON_SUMMARY_BY_ID,
  TRACKS,
  TRACK_BY_ID,
} from '@/content';
import { currentSearch, navigate } from '@/engine/router';
import {
  completedLessonCount,
  completeOnboarding,
  getIsoDate,
  masteredSkillCount,
  progress,
} from '@/engine/store';
import { GAME_CATALOG } from '@/games/catalog';
import { HeroRobotDemo } from '@/games/robot-labirint/HeroRobotDemo';
import { currentMessages, STAGE_TRANSLATIONS } from '@/i18n';
import { FirstRunScreen } from '@/ui/FirstRunScreen';
import { PlacementModal } from '@/ui/PlacementModal';
import { CheckIcon, PlayIcon } from '@/ui/icons';

const FEATURED_GAME_IDS = [
  'robot-labirint',
  'sikl-konveyeri',
  'mantiq-darvozalari',
  'kod-yigish',
  'kompyuter-yigish',
  'tartiblash-poygasi',
];

export function HomePage(): JSX.Element {
  const [placementOpen, setPlacementOpen] = useState(false);
  const state = progress.value;
  const m = currentMessages.value;
  const locale = state.settings.locale;
  const autostart = new URLSearchParams(currentSearch.value).get('autostart') === '1';

  useEffect(() => {
    if (autostart && !state.onboarded) {
      completeOnboarding('');
    }
  }, [autostart, state.onboarded]);

  if (!state.onboarded && !autostart) {
    return <FirstRunScreen />;
  }

  const today = getIsoDate();
  const completedCount = completedLessonCount.value;
  const masteredCount = masteredSkillCount.value;
  const nextLesson = getNextRecommendedLesson(state);
  const nextTrack = TRACK_BY_ID.get(nextLesson.track);
  const dueReviews = state.reviewQueue.filter((item) => item.dueDate <= today);
  const featuredGames = FEATURED_GAME_IDS.map((id) => GAME_CATALOG.find((g) => g.id === id)).filter(
    (g): g is NonNullable<typeof g> => Boolean(g)
  );

  return (
    <div className="space-y-8">
      {/* Hero + Instant Playable Robot Maze */}
      <section className="grid gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-7 shadow-[var(--sh-2)] space-y-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
            {m.home.heroEyebrow}
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)] leading-tight">
            {m.home.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-[var(--on-surface-muted)] leading-relaxed">
            {m.home.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-4 py-1 text-sm font-bold text-[var(--on-surface)]">
            <span className="ws-tabular">
              {completedCount} / {LESSON_SUMMARIES.length} {m.home.progressSummary}
            </span>
            <span aria-hidden="true" className="text-[var(--line-strong)]">·</span>
            <span className="ws-tabular text-[var(--ok-ink)]">
              {masteredCount} {m.skills.ozlashtirildi.toLowerCase()}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/yol')}
              className="ws-key ws-key--primary text-sm sm:text-base"
            >
              <PlayIcon size={18} />
              <span>{m.home.heroCta}</span>
            </button>
            <button
              type="button"
              onClick={() => setPlacementOpen(true)}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm sm:text-base"
            >
              {m.home.placementBtn}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroRobotDemo />
        </div>
      </section>

      {/* Continue Learning + Spaced Review Queue */}
      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-6 shadow-[var(--sh-1)] flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
              {m.home.continueEyebrow} · {nextTrack?.city ?? nextLesson.track}
            </p>
            <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{nextLesson.title}</h2>
            <p className="text-sm text-[var(--on-surface-muted)]">{nextLesson.objectives[0]}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-[var(--on-surface-muted)] ws-tabular">
              ~{nextLesson.minutes} daqiqa
            </span>
            <button
              type="button"
              onClick={() => navigate(`/dars/${nextLesson.id}`)}
              className="ws-key ws-key--glaze text-sm"
            >
              <PlayIcon size={16} />
              <span>{m.home.continueBtn}</span>
            </button>
          </div>
        </article>

        <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-6 shadow-[var(--sh-1)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{m.home.reviewTitle}</h2>
            <span className="text-xs font-bold text-[var(--ok-ink)] ws-tabular">
              {dueReviews.length} ta navbatda
            </span>
          </div>

          {dueReviews.length === 0 ? (
            <p className="text-sm text-[var(--on-surface-muted)]">{m.home.reviewEmpty}</p>
          ) : (
            <ul className="space-y-2">
              {dueReviews.slice(0, 3).map((item) => {
                const summary = LESSON_SUMMARY_BY_ID.get(item.id);
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--on-surface)] truncate">
                        {summary?.title ?? item.id}
                      </div>
                      <div className="text-xs text-[var(--on-surface-muted)]">{item.skillId}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/dars/${item.id}`)}
                      className="ws-key ws-key--primary text-xs px-3 py-1.5 shrink-0"
                    >
                      {m.home.reviewStart}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>

      {/* 10 Silk Road Stages Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--on-surface)]">
            {m.home.roadmapTitle}
          </h2>
          <a
            href="/yol"
            onClick={(e) => {
              e.preventDefault();
              navigate('/yol');
            }}
            className="text-sm font-bold text-[var(--accent)] hover:underline"
          >
            {m.home.roadmapLink} →
          </a>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TRACKS.map((track) => {
            const comp = getTrackCompletion(track, state);
            const tMeta = STAGE_TRANSLATIONS[locale]?.[track.id];
            return (
              <a
                key={track.id}
                href={`/yol/${track.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`/yol/${track.id}`);
                }}
                style={{ borderTopColor: `var(--stage-${track.id})`, borderTopWidth: '5px' }}
                className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-3.5 no-underline hover:shadow-[var(--sh-2)] transition-shadow flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 text-xs font-extrabold text-[var(--on-surface-muted)]">
                    <span>
                      {track.order}. {track.city}
                    </span>
                    {comp.total > 0 && comp.done === comp.total && (
                      <CheckIcon size={14} className="text-[var(--ok-ink)]" />
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold text-[var(--on-surface)] mt-1 leading-snug">
                    {tMeta?.title ?? track.title}
                  </h3>
                </div>
                <div className="text-xs font-bold text-[var(--info-ink)] ws-tabular">
                  {comp.done}/{comp.total} {m.yol.lessonsUnit}
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Featured Practical Games */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--on-surface)]">
            {m.home.recommendedGames}
          </h2>
          <a
            href="/oyinlar"
            onClick={(e) => {
              e.preventDefault();
              navigate('/oyinlar');
            }}
            className="text-sm font-bold text-[var(--accent)] hover:underline"
          >
            {m.home.allGamesLink} ({GAME_CATALOG.length}) →
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGames.map((game) => {
            const solvedCount = Object.keys(state.games[game.id] ?? {}).length;
            return (
              <article
                key={game.id}
                className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-1)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--on-surface-muted)]">
                    <span>{m.game.tierLabels[game.defaultTier]}</span>
                    <span className="ws-tabular">
                      {game.levelCount} {m.game.puzzleUnit}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[var(--on-surface)]">{game.title}</h3>
                  <p className="text-sm text-[var(--on-surface-muted)]">{game.shortDesc}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
                  <span className="text-xs font-bold text-[var(--ok-ink)] ws-tabular">
                    {solvedCount}/{game.levelCount} {m.yol.doneLabel.toLowerCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/oyin/${game.id}`)}
                    className="ws-key ws-key--primary text-xs px-3 py-1.5"
                  >
                    <PlayIcon size={14} />
                    <span>{m.game.playBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <PlacementModal open={placementOpen} onClose={() => setPlacementOpen(false)} />
    </div>
  );
}

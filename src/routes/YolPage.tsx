import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { getTrackCompletion, TRACKS } from '@/content';
import { navigate } from '@/engine/router';
import { progress } from '@/engine/store';
import { currentMessages, STAGE_TRANSLATIONS } from '@/i18n';
import { PlacementModal } from '@/ui/PlacementModal';
import { CheckIcon, PlayIcon } from '@/ui/icons';

export function YolPage(): JSX.Element {
  const [placementOpen, setPlacementOpen] = useState(false);
  const state = progress.value;
  const m = currentMessages.value;
  const locale = state.settings.locale;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
            {m.yol.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">{m.yol.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlacementOpen(true)}
          className="ws-key bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm"
        >
          {m.yol.placementBtn}
        </button>
      </header>

      {/* Silk Road 10-Stage Ribbon */}
      <div
        className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-1)] overflow-x-auto"
        aria-label="Ipak yoʻli bosqichlari"
      >
        <div className="flex items-center gap-2 min-w-max">
          {TRACKS.map((track, idx) => {
            const comp = getTrackCompletion(track, state);
            const passed = Boolean(state.checkpoints[track.id]);
            return (
              <div key={track.id} className="flex items-center gap-2">
                <a
                  href={`/yol/${track.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/yol/${track.id}`);
                  }}
                  style={{ borderColor: `var(--stage-${track.id})` }}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-[var(--r-card)] border-2 bg-[var(--surface)] no-underline text-xs font-extrabold text-[var(--on-surface)] hover:bg-[var(--surface-inset)]"
                >
                  <span
                    style={{ backgroundColor: `var(--stage-${track.id})` }}
                    className="w-5 h-5 rounded-full text-white inline-flex items-center justify-center text-[11px]"
                  >
                    {track.order}
                  </span>
                  <span>{track.city}</span>
                  {(passed || (comp.total > 0 && comp.done === comp.total)) && (
                    <CheckIcon size={14} className="text-[var(--ok-ink)]" />
                  )}
                </a>
                {idx < TRACKS.length - 1 && (
                  <span aria-hidden="true" className="text-[var(--line-strong)] font-bold">
                    →
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 10 Stage Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {TRACKS.map((track) => {
          const comp = getTrackCompletion(track, state);
          const tMeta = STAGE_TRANSLATIONS[locale]?.[track.id];
          const isFull = track.status === 'done';
          const checkpointPassed = Boolean(state.checkpoints[track.id]);

          return (
            <article
              key={track.id}
              style={{ borderLeftColor: `var(--stage-${track.id})`, borderLeftWidth: '6px' }}
              className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-1)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--on-surface-muted)]">
                    {track.order}-bosqich · {track.city}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${
                      isFull
                        ? 'border-[var(--ok)] text-[var(--ok-ink)] bg-[var(--surface-inset)]'
                        : 'border-[var(--info)] text-[var(--info-ink)] bg-[var(--surface-inset)]'
                    }`}
                  >
                    {isFull ? m.yol.openStatus : m.yol.mapReadyStatus}
                  </span>
                </div>

                <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
                  {tMeta?.title ?? track.title}
                </h2>
                <p className="text-sm text-[var(--on-surface-muted)]">
                  {tMeta?.subtitle ?? track.subtitle}
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--on-surface)] ws-tabular">
                    <span>
                      {comp.done}/{comp.total} {m.yol.lessonsUnit} · {track.gameIds.length}{' '}
                      {m.yol.gamesUnit}
                    </span>
                    <span>{checkpointPassed ? 'Tekshiruv ✓' : `${comp.pct}%`}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={comp.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${track.city} bosqichi progressi`}
                    className="h-2.5 rounded-full bg-[var(--surface-inset)] overflow-hidden border border-[var(--line)]"
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${comp.pct}%`,
                        backgroundColor: `var(--stage-${track.id})`,
                      }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/yol/${track.id}`)}
                  className="ws-key ws-key--primary w-full text-sm"
                >
                  <PlayIcon size={16} />
                  <span>
                    {track.city}: {comp.done > 0 ? m.home.continueEyebrow : m.home.continueBtn}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <PlacementModal open={placementOpen} onClose={() => setPlacementOpen(false)} />
    </div>
  );
}

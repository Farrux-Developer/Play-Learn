import type { JSX } from 'preact';
import { getTrackCompletion, TRACKS } from '@/content';
import { navigate } from '@/engine/router';
import { progress } from '@/engine/store';
import { UZ } from '@/i18n/uz';

export function YolPage(): JSX.Element {
  const state = progress.value;

  const openTrack = (e: Event, id: string) => {
    e.preventDefault();
    navigate(`/yol/${id}`);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {UZ.yol.title}
        </h1>
        <p className="text-base text-[var(--on-surface-muted)] max-w-2xl">
          {UZ.yol.subtitle}
        </p>
      </header>

      {/* Silk Road SVG route ribbon */}
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-1)] overflow-hidden">
        <svg viewBox="0 0 960 90" className="w-full h-16" aria-hidden="true">
          <path
            d="M 30 45 Q 160 10, 290 45 T 550 45 T 810 45 T 930 45"
            fill="none"
            stroke="var(--line)"
            stroke-width="6"
            stroke-linecap="round"
            stroke-dasharray="8 8"
          />
          <path
            d="M 30 45 Q 160 10, 290 45 T 550 45 T 810 45 T 930 45"
            fill="none"
            stroke="var(--accent)"
            stroke-width="6"
            stroke-linecap="round"
            className="ws-road-progress"
          />
          {TRACKS.map((t, idx) => {
            const x = 35 + idx * 81;
            const y = idx % 2 === 0 ? 45 : 34;
            return (
              <circle
                key={t.id}
                cx={x}
                cy={y}
                r={t.status === 'done' ? '9' : '6'}
                fill={`var(--station-${t.id})`}
                stroke="var(--surface-raised)"
                stroke-width="2.5"
              />
            );
          })}
        </svg>
      </div>

      {/* 12 Silk Road Stations */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TRACKS.map((track) => {
          const stats = getTrackCompletion(track, state);
          const isOpen = track.status === 'done';
          return (
            <article
              key={track.id}
              className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-2 font-extrabold text-sm"
                    style={{ color: `var(--station-${track.id})` }}
                  >
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: `var(--station-${track.id})` }}
                    />
                    {track.order}. {track.city}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      isOpen ? 'text-[var(--ok-ink)]' : 'text-[var(--on-surface-muted)]'
                    }`}
                  >
                    {isOpen ? UZ.yol.openStatus : UZ.yol.soonStatus}
                  </span>
                </div>

                <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{track.title}</h2>
                <p className="text-sm text-[var(--on-surface-muted)]">{track.subtitle}</p>
              </div>

              <div className="space-y-3 pt-1">
                {isOpen ? (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-[var(--on-surface-muted)] ws-tabular">
                        <span>
                          {stats.done}/{stats.total} {UZ.yol.lessonsUnit}
                        </span>
                        <span>{stats.pct}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={stats.pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${track.city} jarayoni`}
                        className="h-2.5 rounded-full bg-[var(--surface-inset)] overflow-hidden"
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${stats.pct}%`,
                            backgroundColor: `var(--station-${track.id})`,
                          }}
                        />
                      </div>
                    </div>
                    <a
                      href={`/yol/${track.id}`}
                      onClick={(e) => openTrack(e, track.id)}
                      className="ws-key ws-key--primary w-full text-sm no-underline"
                    >
                      Bekatni ochish
                    </a>
                  </>
                ) : (
                  <a
                    href={`/yol/${track.id}`}
                    onClick={(e) => openTrack(e, track.id)}
                    className="ws-key w-full text-sm bg-[var(--surface)] text-[var(--on-surface-muted)] no-underline"
                  >
                    Rejani koʻrish · {UZ.yol.soonStatus}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

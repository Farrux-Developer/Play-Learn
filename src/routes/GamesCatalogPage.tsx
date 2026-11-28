import { useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { TRACK_BY_ID, TRACKS } from '@/content';
import { navigate } from '@/engine/router';
import { progress } from '@/engine/store';
import { GAME_CATALOG } from '@/games/catalog';
import { UZ } from '@/i18n/uz';
import { PlayIcon, StarIcon } from '@/ui/icons';

export function GamesCatalogPage(): JSX.Element {
  const [stationFilter, setStationFilter] = useState<string>('all');
  const state = progress.value;

  const filtered = useMemo(
    () =>
      stationFilter === 'all'
        ? GAME_CATALOG
        : GAME_CATALOG.filter((g) => g.trackId === stationFilter),
    [stationFilter]
  );

  // Order playable games first inside "Barchasi"
  const sorted = useMemo(
    () => [...filtered].sort((a, b) => Number(b.playable) - Number(a.playable)),
    [filtered]
  );

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {UZ.nav.games}
        </h1>
        <p className="text-base text-[var(--on-surface-muted)] max-w-2xl">
          Har bir oʻyin — IT tushunchasini amalda sinab koʻradigan mini-ustaxona. Barcha 23 ta interaktiv oʻyin ustaxonasi ochiq.
        </p>
      </header>

      {/* Functional station filter bar */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Bekat boʻyicha saralash">
        <button
          type="button"
          onClick={() => setStationFilter('all')}
          className={`min-h-[48px] px-4 rounded-[var(--r-card)] border-2 font-bold text-sm cursor-pointer ${
            stationFilter === 'all'
              ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
              : 'bg-[var(--surface-raised)] text-[var(--on-surface)] border-[var(--line-strong)]'
          }`}
        >
          {UZ.game.allStations} ({GAME_CATALOG.length})
        </button>
        {TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStationFilter(t.id)}
            className={`min-h-[48px] px-3.5 rounded-[var(--r-card)] border-2 font-bold text-sm cursor-pointer ${
              stationFilter === t.id
                ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                : 'bg-[var(--surface-raised)] text-[var(--on-surface)] border-[var(--line-strong)]'
            }`}
          >
            {t.order}. {t.city}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((game) => {
          const track = TRACK_BY_ID.get(game.trackId);
          const gameStats = state.games[game.id] ?? {};
          const solvedLevels = Object.keys(gameStats).length;
          const starsSum = Object.values(gameStats).reduce((s, r) => s + r.stars, 0);

          return (
            <article
              key={game.id}
              className={`rounded-[var(--r-panel)] border-2 p-5 flex flex-col justify-between gap-4 ${
                game.playable
                  ? 'bg-[var(--surface-raised)] border-[var(--line-strong)] shadow-[var(--sh-2)]'
                  : 'bg-[var(--surface-inset)] border-[var(--line)] opacity-85'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span style={{ color: `var(--station-${game.trackId})` }}>
                    {track?.order}. {track?.city}
                  </span>
                  <span className="text-[var(--on-surface-muted)]">
                    {UZ.game.tierLabels[game.defaultTier]} · {game.levelCount} daraja
                  </span>
                </div>

                <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{game.title}</h2>
                <p className="text-sm text-[var(--on-surface-muted)]">{game.shortDesc}</p>
                <p className="text-xs text-[var(--on-surface-muted)]">{game.ruleOneLine}</p>
              </div>

              <div className="space-y-3 pt-1">
                {game.playable ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--on-surface-muted)] ws-tabular">
                      <span>Yechilgan: {solvedLevels}/{game.levelCount}</span>
                      <span className="inline-flex items-center gap-1 text-[var(--on-surface)]">
                        <StarIcon filled={starsSum > 0} size={14} /> {starsSum}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/oyin/${game.id}`)}
                      className="ws-key ws-key--primary w-full text-sm"
                    >
                      <PlayIcon size={16} />
                      <span>{UZ.game.playBtn}</span>
                    </button>
                  </>
                ) : (
                  <div className="text-sm font-bold text-[var(--on-surface-muted)]">
                    {UZ.game.soonBtn}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

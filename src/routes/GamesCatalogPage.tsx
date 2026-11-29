import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { TRACKS, TRACK_BY_ID } from '@/content';
import { navigate } from '@/engine/router';
import { progress } from '@/engine/store';
import { GAME_CATALOG } from '@/games/catalog';
import { currentMessages } from '@/i18n';
import { PlayIcon } from '@/ui/icons';

export function GamesCatalogPage(): JSX.Element {
  const [selectedTrack, setSelectedTrack] = useState<string>('all');
  const state = progress.value;
  const m = currentMessages.value;

  const filteredGames =
    selectedTrack === 'all'
      ? GAME_CATALOG
      : GAME_CATALOG.filter((g) => g.trackId === selectedTrack);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {m.nav.games} ({GAME_CATALOG.length})
        </h1>
        <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">
          Har bir bosqichdagi nazariyani mustahkamlovchi qisqa, tushunarli amaliy topshiriqlar.
        </p>
      </header>

      {/* Stage Filter Controls */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Bosqich boʻyicha saralash">
        <button
          type="button"
          onClick={() => setSelectedTrack('all')}
          className={`min-h-[44px] px-3.5 rounded-[var(--r-card)] border-2 text-xs sm:text-sm font-bold cursor-pointer ${
            selectedTrack === 'all'
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
              : 'border-[var(--line-strong)] bg-[var(--surface-raised)] text-[var(--on-surface)]'
          }`}
        >
          {m.game.allStations} ({GAME_CATALOG.length})
        </button>

        {TRACKS.filter((t) => GAME_CATALOG.some((g) => g.trackId === t.id)).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTrack(t.id)}
            style={
              selectedTrack === t.id
                ? { backgroundColor: `var(--stage-${t.id})`, borderColor: `var(--stage-${t.id})`, color: '#fff' }
                : undefined
            }
            className={`min-h-[44px] px-3.5 rounded-[var(--r-card)] border-2 text-xs sm:text-sm font-bold cursor-pointer ${
              selectedTrack === t.id
                ? ''
                : 'border-[var(--line-strong)] bg-[var(--surface-raised)] text-[var(--on-surface)]'
            }`}
          >
            {t.order}. {t.city}
          </button>
        ))}
      </div>

      {/* Games Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredGames.map((game) => {
          const track = TRACK_BY_ID.get(game.trackId);
          const recs = Object.values(state.games[game.id] ?? {});
          const solvedCount = recs.length;
          const unassistedCount = recs.filter((r) => r.unassisted).length;

          return (
            <article
              key={game.id}
              style={{ borderTopColor: `var(--stage-${game.trackId})`, borderTopWidth: '5px' }}
              className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-1)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--on-surface-muted)]">
                  <span>
                    {track?.city ?? game.trackId} · {m.game.tierLabels[game.defaultTier]}
                  </span>
                  <span className="ws-tabular">
                    {game.levelCount} {m.game.puzzleUnit}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{game.title}</h2>
                <p className="text-sm text-[var(--on-surface-muted)]">{game.shortDesc}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--line)]">
                <span className="text-xs font-bold text-[var(--ok-ink)] ws-tabular">
                  {solvedCount}/{game.levelCount} · {unassistedCount} yordamsiz
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/oyin/${game.id}`)}
                  className="ws-key ws-key--primary text-xs px-3.5 py-2"
                >
                  <PlayIcon size={14} />
                  <span>{m.game.playBtn}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

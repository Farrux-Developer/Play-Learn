import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren, JSX } from 'preact';
import type { DifficultyTier } from '@/content/types';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { UZ } from '@/i18n/uz';
import { LightbulbIcon, ResetIcon, StarIcon, UndoIcon } from '@/ui/icons';

interface GameShellProps {
  title: string;
  levelTitle: string;
  levelOrder: number;
  totalLevels: number;
  tier: DifficultyTier;
  stepsUsed: number;
  parSteps: number;
  stepsUnit?: string;
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
  hints: [string, string, string];
  outcome: { solved: boolean; stars: 1 | 2 | 3; xpAwarded: number } | null;
  onNextLevel: (() => void) | null;
  onReplay: () => void;
  statusMessage?: string;
  children: ComponentChildren;
}

export function GameShell({
  title,
  levelTitle,
  levelOrder,
  totalLevels,
  tier,
  stepsUsed,
  parSteps,
  stepsUnit = 'qator',
  canUndo,
  onUndo,
  onRestart,
  hints,
  outcome,
  onNextLevel,
  onReplay,
  statusMessage = '',
  children,
}: GameShellProps): JSX.Element {
  const [hintStep, setHintStep] = useState(0); // 0 = closed, 1..3 revealed
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setHintStep(0);
    setPaused(false);
  }, [levelOrder]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (e.key.toLowerCase() === 'p' || (e.key === 'Escape' && !outcome)) {
        setPaused((prev) => !prev);
      } else if (e.key === 'Escape' && hintStep > 0) {
        setHintStep(0);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [outcome, hintStep]);

  return (
    <div className="space-y-4">
      {/* Compact game bar (keeps <= 15% of viewport height) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] px-4 py-3 shadow-[var(--sh-2)]">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/oyinlar')}
            className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            ← {UZ.nav.games}
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[var(--on-surface)] truncate">
              {title} · {levelOrder}/{totalLevels}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--on-surface-muted)] truncate">
              {levelTitle} · {UZ.game.tierLabels[tier]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            aria-label="Qadamlar hisobi"
            className="px-3 py-2 rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] text-sm font-bold ws-tabular text-[var(--on-surface)]"
          >
            {stepsUsed} / {parSteps} {stepsUnit}
          </div>

          <button
            type="button"
            onClick={() => {
              playSound('tap');
              onUndo();
            }}
            disabled={!canUndo}
            title={`${UZ.game.undo} (Z)`}
            className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <UndoIcon size={16} />
            <span className="hidden sm:inline">{UZ.game.undo}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('tap');
              onRestart();
            }}
            title={`${UZ.game.restart} (R)`}
            className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <ResetIcon size={16} />
            <span className="hidden sm:inline">{UZ.game.restart}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('tap');
              setHintStep((prev) => (prev === 0 ? 1 : Math.min(3, prev + 1)));
            }}
            className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--reward)] border-[var(--reward)]"
          >
            <LightbulbIcon size={16} />
            <span>{UZ.game.hint}</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused(true)}
            title={`${UZ.game.pause} (P)`}
            className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            {UZ.game.pause}
          </button>
        </div>
      </div>

      {/* Aria live region for screen readers */}
      <div className="sr-only" aria-live="polite">
        {statusMessage}
      </div>

      {/* 3-level progressive hint panel */}
      {hintStep > 0 && (
        <aside
          role="region"
          aria-label="Bosqichma-bosqich yordam"
          className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--reward)] p-4 text-sm text-[var(--on-surface)] shadow-[var(--sh-2)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-bold text-[var(--reward)]">
                Yordam ({hintStep}/3):
              </p>
              <pre className="whitespace-pre-wrap ws-mono text-sm text-[var(--on-surface)] m-0">
                {hints[hintStep - 1]}
              </pre>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hintStep < 3 && (
                <button
                  type="button"
                  onClick={() => setHintStep((s) => Math.min(3, s + 1))}
                  className="ws-key min-h-[48px] px-3 py-1.5 text-xs bg-[var(--surface)] text-[var(--on-surface)]"
                >
                  Yana yordam
                </button>
              )}
              <button
                type="button"
                onClick={() => setHintStep(0)}
                aria-label="Yordamni yopish"
                className="min-w-[48px] min-h-[48px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] font-bold text-[var(--on-surface)]"
              >
                ×
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main interactive stage */}
      {children}

      {/* Pause modal */}
      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-pause-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-w-sm w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="game-pause-title" className="text-2xl font-extrabold text-[var(--on-surface)]">
              {UZ.game.pause}
            </h2>
            <p className="text-sm text-[var(--on-surface-muted)]">
              {title} — {levelOrder}-daraja ({levelTitle})
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="ws-key ws-key--primary w-full"
              >
                {UZ.game.resume}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  onRestart();
                }}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {UZ.game.restart}
              </button>
              <button
                type="button"
                onClick={() => navigate('/oyinlar')}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {UZ.game.backToCatalog}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory modal */}
      {outcome && outcome.solved && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-win-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-w-md w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--ok)] p-6 shadow-[var(--sh-3)] space-y-4 text-center ws-ok-pop">
            <div className="flex justify-center gap-2" aria-label={`${outcome.stars} ta yulduz`}>
              {[1, 2, 3].map((n) => (
                <StarIcon key={n} filled={n <= outcome.stars} size={36} />
              ))}
            </div>
            <h2 id="game-win-title" className="text-2xl font-extrabold text-[var(--on-surface)]">
              {UZ.game.winTitle}
            </h2>
            <p className="text-base font-bold text-[var(--reward)] ws-tabular">
              +{outcome.xpAwarded} XP qoʻshildi
            </p>
            <p className="text-sm text-[var(--on-surface-muted)]">
              {stepsUsed} {stepsUnit} bilan yechildi (eng maqbul: {parSteps} {stepsUnit}).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onReplay}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {UZ.game.replay}
              </button>
              {onNextLevel ? (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="ws-key ws-key--glaze w-full"
                >
                  {UZ.game.nextLevel} →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/oyinlar')}
                  className="ws-key ws-key--primary w-full"
                >
                  {UZ.game.backToCatalog}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren, JSX } from 'preact';
import type { DifficultyTier } from '@/content/types';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { currentMessages } from '@/i18n';
import { CheckIcon, LightbulbIcon, ResetIcon, UndoIcon } from '@/ui/icons';

interface GameShellProps {
  title: string;
  levelTitle: string;
  levelOrder: number;
  totalLevels: number;
  worldTitle?: string;
  tier: DifficultyTier;
  stepsUsed: number;
  parSteps: number;
  stepsUnit?: string;
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
  hints: [string, string, string];
  onHintUsed?: (tier: number) => void;
  outcome: { solved: boolean; parMet?: boolean } | null;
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
  worldTitle,
  tier,
  stepsUsed,
  parSteps,
  stepsUnit = 'qator',
  canUndo,
  onUndo,
  onRestart,
  hints,
  onHintUsed,
  outcome,
  onNextLevel,
  onReplay,
  statusMessage = '',
  children,
}: GameShellProps): JSX.Element {
  const m = currentMessages.value;
  const [hintStep, setHintStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setHintStep(0);
    setPaused(false);
  }, [levelOrder]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.closest('.cm-editor'))) {
        return;
      }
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] px-4 py-3 shadow-[var(--sh-2)]">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/oyinlar')}
            className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            ← {m.nav.games}
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-[var(--on-surface)] truncate">
              {title} · {levelOrder}/{totalLevels}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--on-surface-muted)] truncate">
              {worldTitle ? `${worldTitle} · ` : ''}
              {levelTitle} · {m.game.tierLabels[tier]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            aria-label="Buyruqlar cheklovi"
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
            title={`${m.game.undo} (Z)`}
            className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <UndoIcon size={16} />
            <span className="hidden sm:inline">{m.game.undo}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('tap');
              onRestart();
            }}
            title={`${m.game.restart} (R)`}
            className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <ResetIcon size={16} />
            <span className="hidden sm:inline">{m.game.restart}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('tap');
              const next = hintStep === 0 ? 1 : Math.min(3, hintStep + 1);
              setHintStep(next);
              onHintUsed?.(next);
            }}
            className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--reward-ink)] border-[var(--reward)]"
          >
            <LightbulbIcon size={16} />
            <span>{m.game.hint}</span>
          </button>

          <button
            type="button"
            onClick={() => setPaused(true)}
            title={`${m.game.pause} (P)`}
            className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            {m.game.pause}
          </button>
        </div>
      </div>

      <div className="sr-only" aria-live="polite">
        {statusMessage}
      </div>

      {hintStep > 0 && (
        <aside
          role="region"
          aria-label="Bosqichma-bosqich ishora"
          className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--reward)] p-4 text-sm text-[var(--on-surface)] shadow-[var(--sh-2)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <p className="font-bold text-[var(--reward-ink)]">
                Ishora ({hintStep}/3 · jarimasiz):
              </p>
              <pre className="whitespace-pre-wrap ws-mono text-sm text-[var(--on-surface)] m-0">
                {hints[hintStep - 1]}
              </pre>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {hintStep < 3 && (
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(3, hintStep + 1);
                    setHintStep(next);
                    onHintUsed?.(next);
                  }}
                  className="ws-key min-h-[44px] px-3 py-1.5 text-xs bg-[var(--surface)] text-[var(--on-surface)]"
                >
                  Keyingi ishora
                </button>
              )}
              <button
                type="button"
                onClick={() => setHintStep(0)}
                aria-label="Ishorani yopish"
                className="min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] font-bold text-[var(--on-surface)] cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        </aside>
      )}

      {children}

      {paused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-pause-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-w-sm w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="game-pause-title" className="text-2xl font-extrabold text-[var(--on-surface)]">
              {m.game.pause}
            </h2>
            <p className="text-sm text-[var(--on-surface-muted)]">
              {title} — {levelOrder}-{m.game.puzzleUnit} ({levelTitle})
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="ws-key ws-key--primary w-full"
              >
                {m.game.resume}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  onRestart();
                }}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {m.game.restart}
              </button>
              <button
                type="button"
                onClick={() => navigate('/oyinlar')}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {m.game.backToCatalog}
              </button>
            </div>
          </div>
        </div>
      )}

      {outcome && outcome.solved && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-win-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
        >
          <div className="max-w-md w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--ok)] p-6 shadow-[var(--sh-3)] space-y-4 text-center ws-ok-pop">
            <div className="mx-auto inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--c-glaze)] text-[#042320]">
              <CheckIcon size={30} />
            </div>
            <h2 id="game-win-title" className="text-2xl font-extrabold text-[var(--on-surface)]">
              {m.game.winTitle}
            </h2>
            <p className="text-sm font-semibold text-[var(--on-surface)]">
              {stepsUsed} {stepsUnit} ishlatildi (shart: ≤ {parSteps} {stepsUnit}).
            </p>
            {outcome.parMet === false && (
              <p className="text-xs text-[var(--info-ink)]">
                Topshiriq yechildi! Xohlasangiz, {parSteps} {stepsUnit} ichida qisqaroq yechib koʻring.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onReplay}
                className="ws-key w-full bg-[var(--surface)] text-[var(--on-surface)]"
              >
                {m.game.replay}
              </button>
              {onNextLevel ? (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="ws-key ws-key--glaze w-full"
                >
                  {m.game.nextLevel}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/oyinlar')}
                  className="ws-key ws-key--primary w-full"
                >
                  {m.game.backToCatalog}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

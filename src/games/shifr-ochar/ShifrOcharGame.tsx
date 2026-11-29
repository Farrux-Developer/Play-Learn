import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  caesarTransform,
  checkCipherAnswer,
  isOptimalCipherRun,
  letterFrequencies,
} from './engine';
import { getCipherLevels } from './levels';

export default function ShifrOcharGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getCipherLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [guessShift, setGuessShift] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setGuessShift(0);
    setHistory([]);
    setMoves(0);
    setErrorMsg('');
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const updateShift = useCallback((nextShift: number) => {
    const wrapped = ((nextShift % 26) + 26) % 26;
    playSound('tap');
    setHistory((h) => [...h.slice(-24), guessShift]);
    setGuessShift(wrapped);
    setMoves((m) => m + 1);
    setErrorMsg('');
  }, [guessShift]);

  const handleSubmit = useCallback(() => {
    if (outcome?.solved) return;
    if (checkCipherAnswer(level, guessShift)) {
      const parMet = isOptimalCipherRun(Math.max(1, moves), level.parMoves);
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('shifr-ochar', level.id, Math.max(1, moves), 3200, {
        unassisted: !usedHints,
        skillId: 'shifr-ochar',
      });
      setOutcome({ solved: true, parMet });
      setStatusMsg(`Toʻgʻri kalit (${guessShift})! Matn tiklandi.`);
    } else {
      playSound('softError');
      setErrorMsg('Hali maʼno chiqmadi yoki kalit mos emas. Gʻildirakni yana surib koʻring.');
      setStatusMsg('Kalit mos emas.');
    }
  }, [outcome, level, guessShift, moves, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setGuessShift(prev);
    setErrorMsg('');
  }, [history]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        updateShift(guessShift + 1);
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        updateShift(guessShift - 1);
      } else if (k === 'enter' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        handleSubmit();
      } else if (k === 'z') {
        handleUndo();
      } else if (k === 'r') {
        resetForLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guessShift, updateShift, handleSubmit, handleUndo, resetForLevel, levelIdx]);

  const cipherText = caesarTransform(level.plainText, level.shift);
  const livePreview =
    level.mode === 'decode'
      ? caesarTransform(cipherText, -guessShift)
      : caesarTransform(level.plainText, guessShift);
  const freqs = letterFrequencies(cipherText);
  const gameProgress = progress.value.games['shifr-ochar'] ?? {};

  return (
    <GameShell
      title="Shifr ochar"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={moves}
      parSteps={level.parMoves}
      stepsUnit="harakat"
      canUndo={history.length > 0}
      onUndo={handleUndo}
      onRestart={() => resetForLevel(levelIdx)}
      hints={level.hints}
      onHintUsed={() => setUsedHints(true)}
      outcome={outcome}
      onReplay={() => resetForLevel(levelIdx)}
      onNextLevel={
        levelIdx < levels.length - 1
          ? () => {
              const next = levels[levelIdx + 1]!;
              setLevelIdx(levelIdx + 1);
              navigate(`/oyin/shifr-ochar?level=${next.id}`, { replace: true });
            }
          : null
      }
      statusMessage={statusMsg}
    >
      <div className="flex flex-wrap gap-2" aria-label="Topshiriqlar roʻyxati">
        {levels.map((lvl, idx) => {
          const rec = gameProgress[lvl.id];
          const active = idx === levelIdx;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLevelIdx(idx)}
              className={`min-w-[48px] min-h-[48px] px-3 rounded-[var(--r-card)] border-2 font-bold text-sm ws-tabular cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                  : rec
                    ? 'bg-[var(--surface-raised)] text-[var(--ok-ink)] border-[var(--ok)]'
                    : 'bg-[var(--surface-raised)] text-[var(--on-surface)] border-[var(--line-strong)]'
              }`}
            >
              {lvl.id === 'kunlik' ? 'Kunlik' : lvl.order}
              {rec ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
              {level.mode === 'decode' ? 'Shifrlangan xabar' : 'Asl matn (shifrlash uchun)'}
            </p>
            <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] p-4 ws-mono text-xl font-extrabold tracking-widest text-[#F5A800]">
              {level.mode === 'decode' ? cipherText : level.plainText}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
              Kalit +{guessShift} bilan natija
            </p>
            <div className="rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] p-4 ws-mono text-xl font-extrabold tracking-widest text-[#19B7A6]">
              {livePreview}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => updateShift(guessShift - 5)} className="ws-key text-sm bg-[#0B3566] text-[#EAF2FF]">
              -5
            </button>
            <button type="button" onClick={() => updateShift(guessShift - 1)} className="ws-key text-sm bg-[#0B3566] text-[#EAF2FF]">
              ← -1
            </button>
            <div className="px-4 py-2 rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.35)] font-extrabold text-lg ws-tabular">
              Kalit: {guessShift}
            </div>
            <button type="button" onClick={() => updateShift(guessShift + 1)} className="ws-key text-sm bg-[#0B3566] text-[#EAF2FF]">
              +1 →
            </button>
            <button type="button" onClick={() => updateShift(guessShift + 5)} className="ws-key text-sm bg-[#0B3566] text-[#EAF2FF]">
              +5
            </button>
            <button type="button" onClick={handleSubmit} className="ws-key ws-key--glaze text-sm ml-auto">
              Tasdiqlash
            </button>
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-bold text-[#F5A800]">
              {errorMsg}
            </p>
          )}
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Koʻrsatma va harf chastotasi</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">{level.clue}</p>
          <div className="space-y-1.5 pt-1">
            {freqs.map((f) => (
              <div key={f.letter} className="flex items-center gap-2 text-xs font-bold ws-tabular">
                <span className="w-6 ws-mono">{f.letter}</span>
                <div className="flex-1 h-3 rounded bg-[var(--surface-inset)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{ width: `${Math.min(100, f.count * 22)}%` }}
                  />
                </div>
                <span>{f.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </GameShell>
  );
}

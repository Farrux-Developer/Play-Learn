import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  isOptimalBinarySearch,
  optimalMid,
  stepBinaryGuess,
  type GuessEntry,
} from './engine';
import { getBinaryLevels } from './levels';

export default function SonTopishGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getBinaryLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [low, setLow] = useState(level.min);
  const [high, setHigh] = useState(level.max);
  const [inputVal, setInputVal] = useState(() => String(optimalMid(level.min, level.max)));
  const [log, setLog] = useState<GuessEntry[]>([]);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setLow(target.min);
    setHigh(target.max);
    setInputVal(String(optimalMid(target.min, target.max)));
    setLog([]);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${target.title}: 1 dan ${target.max} gacha yashirin sonni toping.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const submitGuess = useCallback((rawNumber: number) => {
    if (outcome?.solved) return;
    if (!Number.isFinite(rawNumber)) return;
    const guess = Math.max(level.min, Math.min(level.max, Math.round(rawNumber)));
    const step = stepBinaryGuess(level.secret, guess, low, high);
    const nextLog = [...log, step];
    setLog(nextLog);
    setLow(step.nextLow);
    setHigh(step.nextHigh);
    setInputVal(String(optimalMid(step.nextLow, step.nextHigh)));

    if (step.verdict === 'topildi') {
      const parMet = isOptimalBinarySearch(nextLog.length, level.parGuesses);
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('son-topish', level.id, nextLog.length, 2800, {
        unassisted: !usedHints,
        skillId: 'son-topish',
      });
      setOutcome({ solved: true, parMet });
      setStatusMsg(`Topildi! Yashirin son: ${level.secret}.`);
    } else {
      playSound('tap');
      setStatusMsg(
        step.verdict === 'katta'
          ? `${guess} dan KATTAROQ. Yangi oraliq: ${step.nextLow}..${step.nextHigh}`
          : `${guess} dan KICHIKROQ. Yangi oraliq: ${step.nextLow}..${step.nextHigh}`
      );
    }
  }, [outcome, level, low, high, log, usedHints]);

  const handleUndo = useCallback(() => {
    if (log.length === 0) return;
    const trimmed = log.slice(0, -1);
    const last = trimmed[trimmed.length - 1];
    const nextLow = last ? last.nextLow : level.min;
    const nextHigh = last ? last.nextHigh : level.max;
    setLog(trimmed);
    setLow(nextLow);
    setHigh(nextHigh);
    setInputVal(String(optimalMid(nextLow, nextHigh)));
    setOutcome(null);
  }, [log, level.min, level.max]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === 'm') {
        submitGuess(optimalMid(low, high));
      } else if (k === 'z') {
        handleUndo();
      } else if (k === 'r') {
        resetForLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [low, high, submitGuess, handleUndo, resetForLevel, levelIdx]);

  const totalSpan = Math.max(1, level.max - level.min);
  const leftPct = Math.round(((low - level.min) / totalSpan) * 100);
  const widthPct = Math.max(2, Math.round(((high - low) / totalSpan) * 100));
  const mid = optimalMid(low, high);
  const gameProgress = progress.value.games['son-topish'] ?? {};

  return (
    <GameShell
      title="Son topish (Ikkilik qidirish)"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={log.length}
      parSteps={level.parGuesses}
      stepsUnit="urinish"
      canUndo={log.length > 0}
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
              navigate(`/oyin/son-topish?level=${next.id}`, { replace: true });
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
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
              Faol qidiruv oraligʻi
            </p>
            <div className="text-3xl font-extrabold ws-tabular mt-1">
              {low} ... {high}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="relative h-6 rounded-full bg-[#082447] border border-[rgba(234,242,255,0.3)] overflow-hidden">
              <div
                className="absolute top-0 bottom-0 rounded-full bg-[#19B7A6] transition-all"
                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-[var(--c-chalk-muted)] ws-tabular">
              <span>{level.min}</span>
              <span>Oʻrtasi (M): {mid}</span>
              <span>{level.max}</span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitGuess(Number(inputVal));
            }}
            className="flex flex-wrap gap-2"
          >
            <label htmlFor="binary-guess-input" className="sr-only">
              Taxmin son
            </label>
            <input
              id="binary-guess-input"
              type="number"
              min={low}
              max={high}
              value={inputVal}
              onInput={(e) => setInputVal((e.target as HTMLInputElement).value)}
              className="w-32 min-h-[48px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3 text-lg font-extrabold text-[#EAF2FF] ws-tabular"
            />
            <button type="submit" className="ws-key ws-key--primary text-sm">
              Tekshir
            </button>
            <button
              type="button"
              onClick={() => submitGuess(mid)}
              className="ws-key ws-key--glaze text-sm"
            >
              [M] Oʻrtasini tanla ({mid})
            </button>
          </form>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Urinishlar tarixi</h2>
          {log.length === 0 ? (
            <p className="text-sm text-[var(--on-surface-muted)]">
              Birinchi taxminni kiriting — har gal oraliqning teng yarmini kesib tashlang.
            </p>
          ) : (
            <ul className="space-y-2">
              {log.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-[var(--r-card)] bg-[var(--surface-inset)] px-3 py-2 text-sm font-bold ws-tabular"
                >
                  <span>
                    {idx + 1}-urinish: {item.guess}
                  </span>
                  <span
                    className={
                      item.verdict === 'topildi'
                        ? 'text-[var(--ok-ink)]'
                        : 'text-[var(--info-ink)]'
                    }
                  >
                    {item.verdict === 'topildi'
                      ? 'Topildi!'
                      : item.verdict === 'katta'
                        ? 'Kattaroq ↑'
                        : 'Kichikroq ↓'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </GameShell>
  );
}

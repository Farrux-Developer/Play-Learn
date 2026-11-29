import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { isOptimalSortRun, isSortedAsc, swapIndices } from './engine';
import { getSortLevels } from './levels';

export default function TartiblashPoygasiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getSortLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [items, setItems] = useState<number[]>(() => [...level.initial]);
  const [history, setHistory] = useState<number[][]>([]);
  const [cursor, setCursor] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setItems([...target.initial]);
    setHistory([]);
    setCursor(0);
    setSelectedIdx(null);
    setSwaps(0);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${target.title} boshlandi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const handlePick = useCallback((idx: number) => {
    if (outcome?.solved) return;
    setCursor(idx);
    if (selectedIdx === null) {
      playSound('tap');
      setSelectedIdx(idx);
      setStatusMsg(`${items[idx]} tanlandi. Almashtirish uchun ikkinchi katakni tanlang.`);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }

    const next = swapIndices(items, selectedIdx, idx);
    const nextSwaps = swaps + 1;
    setHistory((h) => [...h.slice(-24), items]);
    setItems(next);
    setSelectedIdx(null);
    setSwaps(nextSwaps);

    if (isSortedAsc(next)) {
      const parMet = isOptimalSortRun(nextSwaps, level.parSwaps);
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('tartiblash-poygasi', level.id, nextSwaps, 3000, {
        unassisted: !usedHints,
        skillId: 'tartiblash-poygasi',
      });
      setOutcome({ solved: true, parMet });
      setStatusMsg(`Tartiblandi! ${nextSwaps} almashtirish.`);
    } else {
      playSound('tap');
      setStatusMsg(`${items[selectedIdx]} va ${items[idx]} almashtirildi.`);
    }
  }, [items, swaps, selectedIdx, outcome, level, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setItems(prev);
    setSwaps((s) => Math.max(0, s - 1));
    setSelectedIdx(null);
    setOutcome(null);
  }, [history]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        setCursor((c) => Math.min(items.length - 1, c + 1));
      } else if (k === ' ' || k === 'enter') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        handlePick(cursor);
      } else if (k === 'z') {
        handleUndo();
      } else if (k === 'r') {
        resetForLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cursor, items.length, handlePick, handleUndo, resetForLevel, levelIdx]);

  const maxVal = Math.max(...items, 1);
  const gameProgress = progress.value.games['tartiblash-poygasi'] ?? {};

  return (
    <GameShell
      title="Saralash poygasi"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={swaps}
      parSteps={level.parSwaps}
      stepsUnit="almashtirish"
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
              navigate(`/oyin/tartiblash-poygasi?level=${next.id}`, { replace: true });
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

      <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>Ikkita sonni tanlab oʻrnini almashtiring — kichikdan kattaga tizing.</span>
          <span className="text-xs text-[var(--c-chalk-muted)] ws-tabular">
            Optimal: {level.parSwaps} | Pufakchali usul: {level.bubbleSwaps} almashtirish
          </span>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-8 gap-3 items-end min-h-[210px] pt-6">
          {items.map((val, idx) => {
            const selected = selectedIdx === idx;
            const focused = cursor === idx;
            const heightPx = Math.max(54, Math.round((val / maxVal) * 165));
            return (
              <button
                key={`${idx}-${val}`}
                type="button"
                onClick={() => handlePick(idx)}
                aria-pressed={selected}
                aria-label={`${idx + 1}-oʻrin, qiymat ${val}`}
                className={`min-h-[54px] rounded-[var(--r-card)] border-2 flex flex-col items-center justify-end pb-2.5 font-extrabold text-base ws-tabular cursor-pointer transition-transform ${
                  selected
                    ? 'bg-[var(--c-saffron)] text-[#0F1E3A] border-[#EAF2FF] -translate-y-2'
                    : focused
                      ? 'bg-[#19B7A6] text-[#06211d] border-[#EAF2FF]'
                      : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.4)]'
                }`}
                style={{ height: `${heightPx}px` }}
              >
                {val}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--c-chalk-muted)]">
          Klaviatura: ← / → kursor, Space / Enter tanlash va almashtirish, Z bekor qilish.
        </p>
      </section>
    </GameShell>
  );
}

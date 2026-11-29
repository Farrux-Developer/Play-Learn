import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  createEmptyGrid,
  encodeRowRle,
  isOptimalPixelRun,
  isPixelGridMatch,
} from './engine';
import { getPixelLevels } from './levels';

export default function PikselRassomGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getPixelLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [grid, setGrid] = useState<boolean[][]>(() => createEmptyGrid());
  const [history, setHistory] = useState<boolean[][][]>([]);
  const [clicks, setClicks] = useState(0);
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setGrid(createEmptyGrid());
    setHistory([]);
    setClicks(0);
    setCursor({ x: 0, y: 0 });
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const toggleCell = useCallback((x: number, y: number) => {
    if (outcome?.solved) return;
    setCursor({ x, y });
    const next = grid.map((row, ry) => (ry === y ? row.map((v, rx) => (rx === x ? !v : v)) : row));
    const nextClicks = clicks + 1;
    setHistory((h) => [...h.slice(-30), grid]);
    setGrid(next);
    setClicks(nextClicks);

    if (isPixelGridMatch(next, level.targetRows)) {
      const parMet = isOptimalPixelRun(nextClicks, level.targetRows);
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('piksel-rassom', level.id, nextClicks, 4000, {
        unassisted: !usedHints,
        skillId: 'piksel-rassom',
      });
      setOutcome({ solved: true, parMet });
      setStatusMsg('Rasm toʻliq tiklandi!');
    } else {
      playSound('tap');
    }
  }, [grid, clicks, outcome, level, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setGrid(prev);
    setClicks((c) => Math.max(0, c - 1));
    setOutcome(null);
  }, [history]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        setCursor((c) => ({ ...c, x: Math.min(7, c.x + 1) }));
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        setCursor((c) => ({ ...c, x: Math.max(0, c.x - 1) }));
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        setCursor((c) => ({ ...c, y: Math.min(7, c.y + 1) }));
      } else if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        setCursor((c) => ({ ...c, y: Math.max(0, c.y - 1) }));
      } else if (k === ' ' || k === 'enter') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        toggleCell(cursor.x, cursor.y);
      } else if (k === 'z') {
        handleUndo();
      } else if (k === 'r') {
        resetForLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cursor, toggleCell, handleUndo, resetForLevel, levelIdx]);

  const gameProgress = progress.value.games['piksel-rassom'] ?? {};

  return (
    <GameShell
      title="Piksel rassom"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={clicks}
      parSteps={level.parClicks}
      stepsUnit="bosish"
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
              navigate(`/oyin/piksel-rassom?level=${next.id}`, { replace: true });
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
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--c-chalk-muted)]">
            <span>Rejim: {level.mode === 'binary' ? 'Ikkilik (0/1)' : 'RLE qisqartma (O=boʻsh, B=boʻyalgan)'}</span>
            <span>Strelkalar + Space</span>
          </div>

          <div className="space-y-1.5 overflow-x-auto">
            {level.targetRows.map((rowStr, y) => {
              const codeLabel = level.mode === 'binary' ? rowStr : encodeRowRle(rowStr);
              const rowMatch = grid[y]!.every((val, x) => val === (rowStr[x] === '1'));
              return (
                <div key={y} className="flex items-center gap-2">
                  <span
                    className={`w-28 shrink-0 text-xs ws-mono font-bold ${
                      rowMatch ? 'text-[#19B7A6]' : 'text-[#EAF2FF]'
                    }`}
                  >
                    {codeLabel}
                  </span>
                  <div className="grid grid-cols-8 gap-1">
                    {Array.from({ length: 8 }, (_, x) => {
                      const lit = Boolean(grid[y]?.[x]);
                      const activeCursor = cursor.x === x && cursor.y === y;
                      return (
                        <button
                          key={x}
                          type="button"
                          onClick={() => toggleCell(x, y)}
                          aria-pressed={lit}
                          aria-label={`${y + 1}-qator ${x + 1}-ustun`}
                          className={`w-9 h-9 sm:w-11 sm:h-11 rounded border-2 cursor-pointer transition-colors ${
                            lit
                              ? 'bg-[#F5A800] border-[#EAF2FF]'
                              : 'bg-[#0B3566] border-[rgba(234,242,255,0.28)]'
                          } ${activeCursor ? 'ring-2 ring-[#19B7A6]' : ''}`}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Qanday oʻqiladi?</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Har bir kompyuter rasmi piksellar toʻridan iborat. Ikkilik usulda har katak 0 yoki 1 bilan saqlanadi, RLE usulida esa bir xil ketma-ket kataklar soni jamlanadi (masalan: <code className="ws-mono font-bold">2O 4B 2O</code>).
          </p>
        </section>
      </div>
    </GameShell>
  );
}

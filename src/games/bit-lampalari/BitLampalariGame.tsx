import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  BIT_WEIGHTS,
  bitsToNumber,
  isOptimalBitRun,
  numberToHexByte,
} from './engine';
import { getBitLevels } from './levels';

export default function BitLampalariGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getBitLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [bits, setBits] = useState<boolean[]>(() => Array(8).fill(false));
  const [history, setHistory] = useState<boolean[][]>([]);
  const [toggles, setToggles] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setBits(Array(8).fill(false));
    setHistory([]);
    setToggles(0);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const toggleBit = useCallback((bitIndex: number) => {
    if (outcome?.solved) return;
    const next = [...bits];
    next[bitIndex] = !next[bitIndex];
    const nextToggles = toggles + 1;
    setHistory((h) => [...h.slice(-24), bits]);
    setBits(next);
    setToggles(nextToggles);

    const val = bitsToNumber(next);
    if (val === level.targetByte) {
      const parMet = isOptimalBitRun(nextToggles, level.targetByte);
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('bit-lampalari', level.id, nextToggles, 2500, {
        unassisted: !usedHints,
        skillId: 'bit-lampalari',
      });
      setOutcome({ solved: true, parMet });
      setStatusMsg(`Barakalla! ${val} (${next.map((b) => (b ? '1' : '0')).join('')}) hosil boʻldi.`);
    } else {
      playSound('tap');
      setStatusMsg(`Joriy yigʻindi: ${val}`);
    }
  }, [bits, toggles, outcome, level, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setBits(prev);
    setToggles((t) => Math.max(0, t - 1));
    setOutcome(null);
  }, [history]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      if (e.key >= '1' && e.key <= '8') {
        e.preventDefault();
        toggleBit(Number(e.key) - 1);
      } else if (e.key.toLowerCase() === 'z') {
        handleUndo();
      } else if (e.key.toLowerCase() === 'r') {
        resetForLevel(levelIdx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleBit, handleUndo, resetForLevel, levelIdx]);

  const currentVal = bitsToNumber(bits);
  const currentHex = numberToHexByte(currentVal);
  const asciiChar = currentVal >= 32 && currentVal <= 126 ? String.fromCharCode(currentVal) : '—';
  const gameProgress = progress.value.games['bit-lampalari'] ?? {};

  return (
    <GameShell
      title="Bit chiroqlari"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={toggles}
      parSteps={level.parMoves}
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
              navigate(`/oyin/bit-lampalari?level=${next.id}`, { replace: true });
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

      <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
              Maqsad
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F5A800] ws-tabular">
              {level.displayPrompt}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3 text-sm ws-tabular">
            <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] px-4 py-2">
              <div className="text-xs text-[var(--c-chalk-muted)]">Oʻnlik</div>
              <div className="text-xl font-extrabold">{currentVal}</div>
            </div>
            <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] px-4 py-2">
              <div className="text-xs text-[var(--c-chalk-muted)]">HEX</div>
              <div className="text-xl font-extrabold ws-mono">0x{currentHex}</div>
            </div>
            <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] px-4 py-2">
              <div className="text-xs text-[var(--c-chalk-muted)]">ASCII</div>
              <div className="text-xl font-extrabold ws-mono">{asciiChar}</div>
            </div>
            {level.mode === 'hex' && (
              <div
                aria-label="HEX rang namunasi"
                className="w-12 h-12 rounded-[var(--r-card)] border-2 border-[#EAF2FF]"
                style={{ backgroundColor: `#${currentHex}7A${currentHex}` }}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {BIT_WEIGHTS.map((weight, idx) => {
            const on = Boolean(bits[idx]);
            return (
              <button
                key={weight}
                type="button"
                onClick={() => toggleBit(idx)}
                aria-pressed={on}
                aria-label={`${weight} bit kaliti, hozir ${on ? '1' : '0'}`}
                className={`min-h-[96px] rounded-[var(--r-card)] border-2 p-2.5 flex flex-col items-center justify-between cursor-pointer transition-transform ${
                  on
                    ? 'bg-[#F5A800] text-[#0F1E3A] border-[#EAF2FF] -translate-y-1'
                    : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.35)]'
                }`}
              >
                <span className="text-xs font-bold opacity-80">[{idx + 1}]</span>
                <span className="text-2xl font-extrabold ws-mono">{on ? '1' : '0'}</span>
                <span className="text-xs font-extrabold ws-tabular">{weight}</span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--c-chalk-muted)]">
          Klaviatura: 1..8 raqamlari bit lampalarini yoqadi/oʻchiradi, Z bekor qiladi.
        </p>
      </section>
    </GameShell>
  );
}

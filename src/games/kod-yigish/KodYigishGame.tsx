import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { runParsonsLines } from './engine';
import { getParsonsLevels } from './levels';

export default function KodYigishGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getParsonsLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [lines, setLines] = useState<string[]>(() => [...level.scrambledLines]);
  const [history, setHistory] = useState<string[][]>([]);
  const [moves, setMoves] = useState(0);
  const [runOut, setRunOut] = useState<{ output: string[]; error?: string } | null>(null);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setLines([...target.scrambledLines]);
    setHistory([]);
    setMoves(0);
    setRunOut(null);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const moveLine = useCallback((idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= lines.length || outcome?.solved) return;
    playSound('tap');
    const next = [...lines];
    [next[idx], next[targetIdx]] = [next[targetIdx]!, next[idx]!];
    setHistory((h) => [...h.slice(-24), lines]);
    setLines(next);
    setMoves((m) => m + 1);
    setRunOut(null);
  }, [lines, outcome]);

  const handleRun = useCallback(() => {
    const res = runParsonsLines(level, lines);
    setRunOut({ output: res.output, error: res.error });
    if (res.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('kod-yigish', level.id, Math.max(1, moves), 3200, {
        unassisted: !usedHints,
        skillId: 'kod-yigish',
      });
      setOutcome({ solved: true, parMet: moves <= level.parMoves + 2 });
      setStatusMsg('Kod toʻgʻri tartibda ishladi!');
    } else {
      playSound('softError');
      setStatusMsg(res.error ?? 'Tartibni yana tekshiring.');
    }
  }, [level, lines, moves, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setLines(prev);
    setRunOut(null);
  }, [history]);

  const gameProgress = progress.value.games['kod-yigish'] ?? {};

  return (
    <GameShell
      title="Kod yigʻish"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={moves}
      parSteps={level.parMoves}
      stepsUnit="siljitish"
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
              navigate(`/oyin/kod-yigish?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--c-chalk-muted)]">Qatorlarni ↑ / ↓ bilan tartiblang</span>
            <button type="button" onClick={handleRun} className="ws-key ws-key--glaze text-sm">
              Kodni ishga tushir
            </button>
          </div>

          <div className="space-y-2">
            {lines.map((line, idx) => (
              <div
                key={`${idx}-${line}`}
                className="flex items-center justify-between gap-2 rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.3)] px-3 py-2"
              >
                <pre className="m-0 ws-mono text-sm text-[#EAF2FF] overflow-x-auto">{line}</pre>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveLine(idx, -1)}
                    aria-label={`${idx + 1}-qatorni yuqoriga surish`}
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-[rgba(234,242,255,0.35)] bg-[#0B3566] font-extrabold text-sm text-[#EAF2FF] cursor-pointer"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === lines.length - 1}
                    onClick={() => moveLine(idx, 1)}
                    aria-label={`${idx + 1}-qatorni pastga surish`}
                    className="min-w-[44px] min-h-[44px] rounded-lg border border-[rgba(234,242,255,0.35)] bg-[#0B3566] font-extrabold text-sm text-[#EAF2FF] cursor-pointer"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Kutilgan natija</h2>
          <pre className="rounded-[var(--r-card)] bg-[var(--surface-inset)] p-3 ws-mono text-sm font-bold text-[var(--ok-ink)]">
            {level.expectedOutput.join('\n')}
          </pre>
          {runOut && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--on-surface-muted)]">Hozirgi chiqish:</div>
              <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint)] text-[var(--c-chalk)] p-3 ws-mono text-sm">
                {runOut.output.length ? runOut.output.join('\n') : '(boʻsh)'}
              </pre>
              {runOut.error && (
                <p role="alert" className="text-xs font-bold text-[var(--warn-ink)]">
                  {runOut.error}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </GameShell>
  );
}

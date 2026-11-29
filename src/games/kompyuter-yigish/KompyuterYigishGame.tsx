import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  PC_PARTS,
  validatePcBuild,
  type PartCategory,
} from './engine';
import { getPcLevels } from './levels';

const CATEGORIES: Array<{ id: PartCategory; title: string }> = [
  { id: 'cpu', title: '1. Protsessor (CPU)' },
  { id: 'ram', title: '2. Tezkor xotira (RAM)' },
  { id: 'storage', title: '3. Doimiy disk' },
  { id: 'psu', title: '4. Quvvat bloki (PSU)' },
];

export default function KompyuterYigishGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getPcLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [selected, setSelected] = useState<Partial<Record<PartCategory, string>>>({});
  const [history, setHistory] = useState<Array<Partial<Record<PartCategory, string>>>>([]);
  const [moves, setMoves] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setSelected({});
    setHistory([]);
    setMoves(0);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const pickPart = useCallback((cat: PartCategory, partId: string) => {
    if (outcome?.solved) return;
    playSound('tap');
    setHistory((h) => [...h.slice(-20), selected]);
    const next = { ...selected, [cat]: partId };
    setSelected(next);
    setMoves((m) => m + 1);
  }, [outcome, selected]);

  const checkBuild = useCallback(() => {
    const res = validatePcBuild(level.goal, selected);
    if (res.valid) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('kompyuter-yigish', level.id, Math.max(4, moves), 3600, {
        unassisted: !usedHints,
        skillId: 'kompyuter-yigish',
      });
      setOutcome({ solved: true, parMet: moves <= level.parMoves + 1 });
      setStatusMsg('Kompyuter mos va ishga tayyor!');
    } else {
      playSound('softError');
      setStatusMsg(res.errors[0] ?? 'Qismlar mos kelmadi.');
    }
  }, [level, selected, moves, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setSelected(prev);
  }, [history]);

  const live = validatePcBuild(level.goal, selected);
  const gameProgress = progress.value.games['kompyuter-yigish'] ?? {};

  return (
    <GameShell
      title="Kompyuter yigʻish"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={moves}
      parSteps={level.parMoves}
      stepsUnit="tanlov"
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
              navigate(`/oyin/kompyuter-yigish?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] items-start">
        <section className="space-y-4">
          {CATEGORIES.map((cat) => {
            const parts = PC_PARTS.filter((p) => p.category === cat.id);
            return (
              <div
                key={cat.id}
                className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 space-y-2.5"
              >
                <h2 className="text-base font-extrabold text-[var(--on-surface)]">{cat.title}</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {parts.map((part) => {
                    const active = selected[cat.id] === part.id;
                    return (
                      <button
                        key={part.id}
                        type="button"
                        onClick={() => pickPart(cat.id, part.id)}
                        aria-pressed={active}
                        className={`min-h-[52px] text-left rounded-[var(--r-card)] border-2 px-3 py-2 text-sm font-bold cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                            : 'bg-[var(--surface)] text-[var(--on-surface)] border-[var(--line-strong)]'
                        }`}
                      >
                        <span>{part.name}</span>
                        <span className="ws-tabular shrink-0">{part.price} sh.b.</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        <aside className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F5A800]">
              Buyurtma talabi
            </p>
            <p className="text-sm">{level.scenario}</p>
          </div>

          <dl className="grid grid-cols-2 gap-2 text-xs ws-tabular">
            <div className="rounded bg-[#082447] p-2.5">
              <dt className="text-[var(--c-chalk-muted)]">Ona plata</dt>
              <dd className="font-extrabold text-sm">{level.goal.boardSocket} · {level.goal.boardMem}</dd>
            </div>
            <div className="rounded bg-[#082447] p-2.5">
              <dt className="text-[var(--c-chalk-muted)]">Byudjet</dt>
              <dd className={`font-extrabold text-sm ${live.totalPrice > level.goal.budget ? 'text-[#E4572E]' : 'text-[#19B7A6]'}`}>
                {live.totalPrice} / {level.goal.budget}
              </dd>
            </div>
            <div className="rounded bg-[#082447] p-2.5">
              <dt className="text-[var(--c-chalk-muted)]">Quvvat</dt>
              <dd className="font-extrabold text-sm">{live.totalWatts}W / {live.psuWatts}W</dd>
            </div>
            <div className="rounded bg-[#082447] p-2.5">
              <dt className="text-[var(--c-chalk-muted)]">Unumdorlik</dt>
              <dd className="font-extrabold text-sm">{live.perfScore} / {level.goal.minPerf}+</dd>
            </div>
          </dl>

          {live.errors.length > 0 && (
            <ul className="space-y-1 text-xs font-bold text-[#F5A800]" aria-live="polite">
              {live.errors.map((err) => (
                <li key={err}>• {err}</li>
              ))}
            </ul>
          )}

          <button type="button" onClick={checkBuild} className="ws-key ws-key--glaze w-full text-sm">
            Yigʻmani tekshirish
          </button>
        </aside>
      </div>
    </GameShell>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { checkFunctionLevel, PIPE_FNS, type PipeFnId } from './engine';
import { getFunctionLevels } from './levels';

export default function FunksiyaZavodiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getFunctionLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [pipeline, setPipeline] = useState<PipeFnId[]>([]);
  const [history, setHistory] = useState<PipeFnId[][]>([]);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setPipeline([]);
    setHistory([]);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const addStage = (fnId: PipeFnId) => {
    if (outcome?.solved || pipeline.length >= 5) return;
    playSound('tap');
    const next = [...pipeline, fnId];
    setHistory((h) => [...h.slice(-20), pipeline]);
    setPipeline(next);

    const check = checkFunctionLevel(level, next);
    if (check.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('funksiya-zavodi', level.id, next.length, 3200, {
        unassisted: !usedHints,
        skillId: 'funksiya-zavodi',
      });
      setOutcome({ solved: true, parMet: check.parMet });
      setStatusMsg('Funksiya konveyeri barcha testlardan oʻtdi!');
    }
  };

  const removeStage = (idx: number) => {
    if (outcome?.solved) return;
    playSound('tap');
    setHistory((h) => [...h.slice(-20), pipeline]);
    setPipeline(pipeline.filter((_, i) => i !== idx));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setPipeline(prev);
  };

  const evalState = checkFunctionLevel(level, pipeline);
  const gameProgress = progress.value.games['funksiya-zavodi'] ?? {};

  return (
    <GameShell
      title="Funksiya zavodi"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={pipeline.length}
      parSteps={level.parSlots}
      stepsUnit="bosqich"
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
              navigate(`/oyin/funksiya-zavodi?level=${next.id}`, { replace: true });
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
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
            Funksiyalar palitrasi (bosib zanjirga qoʻshing)
          </p>
          <div className="flex flex-wrap gap-2">
            {level.availableFns.map((fnId) => {
              const spec = PIPE_FNS[fnId];
              return (
                <button
                  key={fnId}
                  type="button"
                  onClick={() => addStage(fnId)}
                  className="ws-key min-h-[48px] px-3.5 text-sm bg-[#0B3566] text-[#EAF2FF]"
                >
                  + {spec.label} ({spec.formula})
                </button>
              );
            })}
          </div>

          <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] p-4 min-h-[92px] flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[var(--c-chalk-muted)]">Kirish x →</span>
            {pipeline.map((fnId, idx) => (
              <button
                key={`${fnId}-${idx}`}
                type="button"
                onClick={() => removeStage(idx)}
                title="Bosib olib tashlang"
                className="min-h-[44px] px-3 rounded-lg bg-[#F5A800] text-[#0F1E3A] font-extrabold text-xs ws-mono cursor-pointer"
              >
                {PIPE_FNS[fnId].label} ×
              </button>
            ))}
            {pipeline.length === 0 && (
              <span className="text-sm text-[var(--c-chalk-muted)]">Hali funksiya qoʻshilmadi</span>
            )}
            <span className="text-xs font-bold text-[#19B7A6] ml-auto">→ Chiqish</span>
          </div>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Kirish va chiqish jadvali</h2>
          <table className="w-full text-sm text-left ws-tabular border-collapse">
            <thead>
              <tr className="border-b-2 border-[var(--line-strong)] text-xs text-[var(--on-surface-muted)]">
                <th className="py-2">Kirish x</th>
                <th className="py-2">Kutilgan</th>
                <th className="py-2">Sizning natijangiz</th>
              </tr>
            </thead>
            <tbody>
              {level.inputs.map((inp, idx) => {
                const exp = level.expectedOutputs[idx]!;
                const act = evalState.actual[idx]!;
                const ok = pipeline.length > 0 && act === exp;
                return (
                  <tr key={idx} className="border-b border-[var(--line)]">
                    <td className="py-2 font-bold">{inp}</td>
                    <td className="py-2 font-bold text-[var(--info-ink)]">{exp}</td>
                    <td className={`py-2 font-extrabold ${ok ? 'text-[var(--ok-ink)]' : 'text-[var(--warn-ink)]'}`}>
                      {pipeline.length === 0 ? '—' : act} {ok ? '✓' : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </GameShell>
  );
}

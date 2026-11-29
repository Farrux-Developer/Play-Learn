import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { runBugHunterTests, type BugTestResult } from './engine';
import { getBugLevels } from './levels';

export default function BagOvchisiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getBugLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [chosenPatchId, setChosenPatchId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [testResults, setTestResults] = useState<BugTestResult[]>(() => runBugHunterTests(level, level.buggyCode).results);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setChosenPatchId(null);
    setAttempts(0);
    setTestResults(runBugHunterTests(target, target.buggyCode).results);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const applyPatch = (patchId: string) => {
    if (outcome?.solved) return;
    const patch = level.patchOptions.find((p) => p.id === patchId);
    if (!patch) return;
    const nextAttempts = attempts + 1;
    setChosenPatchId(patchId);
    setAttempts(nextAttempts);

    const run = runBugHunterTests(level, patch.patchedCode);
    setTestResults(run.results);

    if (run.allPassed) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('bag-ovchisi', level.id, nextAttempts, 2900, {
        unassisted: !usedHints,
        skillId: 'bag-ovchisi',
      });
      setOutcome({ solved: true, parMet: nextAttempts === 1 });
      setStatusMsg('Barcha avtotestlar yashil!');
    } else {
      playSound('softError');
      setStatusMsg('Xato hali qoldi — boshqa tuzatishni sinang.');
    }
  };

  const activeCode =
    level.patchOptions.find((p) => p.id === chosenPatchId)?.patchedCode ?? level.buggyCode;
  const gameProgress = progress.value.games['bag-ovchisi'] ?? {};

  return (
    <GameShell
      title="Xato ovchisi"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={attempts}
      parSteps={level.parAttempts}
      stepsUnit="urinish"
      canUndo={false}
      onUndo={() => {}}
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
              navigate(`/oyin/bag-ovchisi?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
            Nosoz kod (toʻgʻri tuzatishni tanlang)
          </div>
          <pre className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.3)] p-4 ws-mono text-sm text-[#EAF2FF] overflow-x-auto">
            {activeCode}
          </pre>

          <div className="space-y-2">
            {level.patchOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => applyPatch(opt.id)}
                className={`w-full text-left min-h-[48px] px-4 py-2.5 rounded-[var(--r-card)] border-2 ws-mono text-sm font-bold cursor-pointer ${
                  chosenPatchId === opt.id
                    ? 'bg-[#F5A800] text-[#0F1E3A] border-[#EAF2FF]'
                    : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.35)]'
                }`}
              >
                Tuzatish: {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Avtotestlar natijasi</h2>
          <div className="space-y-2">
            {testResults.map((tr) => (
              <div
                key={tr.label}
                className={`rounded-[var(--r-card)] border-2 p-3 text-sm font-bold ${
                  tr.passed
                    ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                    : 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)]'
                }`}
              >
                <div>{tr.passed ? '✓' : '×'} {tr.label}</div>
                <div className="text-xs font-normal text-[var(--on-surface-muted)] mt-1 ws-mono">
                  Chiqdi: [{tr.actual.join(', ')}] {tr.error ? `(${tr.error})` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </GameShell>
  );
}

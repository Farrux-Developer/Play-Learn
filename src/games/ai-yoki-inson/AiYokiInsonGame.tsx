import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { evaluateAiHumanInspection } from './engine';
import { getAiHumanLevels } from './levels';

export default function AiYokiInsonGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getAiHumanLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [pickedCues, setPickedCues] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);

  const resetForLevel = useCallback((_idx: number) => {
    setPickedCues([]);
    setMistakes(0);
    setFeedback('');
    setUsedHints(false);
    setOutcome(null);
  }, []);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const toggleCue = (id: string) => {
    if (outcome?.solved) return;
    playSound('tap');
    setPickedCues((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setFeedback('');
  };

  const chooseVerdict = (verdict: 'ai' | 'human') => {
    if (outcome?.solved) return;
    const res = evaluateAiHumanInspection(level, pickedCues, verdict, mistakes);
    if (res.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('ai-yoki-inson', level.id, mistakes, 2800, {
        unassisted: !usedHints,
        skillId: 'ai-yoki-inson',
      });
      setOutcome({ solved: true, parMet: res.parMet });
      setFeedback(level.explanation);
    } else {
      playSound('softError');
      setMistakes((m) => m + 1);
      setFeedback(res.error ?? 'Yana tekshiring.');
    }
  };

  const gameProgress = progress.value.games['ai-yoki-inson'] ?? {};

  return (
    <GameShell
      title="AI yoki inson?"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={mistakes}
      parSteps={level.parMistakes}
      stepsUnit="xato"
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
              navigate(`/oyin/ai-yoki-inson?level=${next.id}`, { replace: true });
            }
          : null
      }
      statusMessage={feedback}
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

      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-6 space-y-4 shadow-[var(--sh-2)]">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
          Mavzu: {level.topic}
        </p>
        <blockquote className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border-2 border-[var(--line)] p-4 text-base sm:text-lg font-semibold text-[var(--on-surface)] m-0">
          “{level.excerpt}”
        </blockquote>

        <div className="space-y-2">
          <p className="text-sm font-bold text-[var(--on-surface)]">1. Matnda qaysi belgi koʻrinmoqda?</p>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {level.cues.map((cue) => {
              const active = pickedCues.includes(cue.id);
              return (
                <button
                  key={cue.id}
                  type="button"
                  onClick={() => toggleCue(cue.id)}
                  aria-pressed={active}
                  className={`min-h-[48px] text-left px-4 py-2.5 rounded-[var(--r-card)] border-2 text-sm font-bold cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                      : 'bg-[var(--surface)] text-[var(--on-surface)] border-[var(--line-strong)]'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {cue.label}
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <p role="status" className="text-sm font-bold text-[var(--warn-ink)]">
            {feedback}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button type="button" onClick={() => chooseVerdict('ai')} className="ws-key ws-key--primary text-sm">
            AI andozasi
          </button>
          <button type="button" onClick={() => chooseVerdict('human')} className="ws-key ws-key--glaze text-sm">
            Inson yozuvi
          </button>
        </div>
      </section>
    </GameShell>
  );
}

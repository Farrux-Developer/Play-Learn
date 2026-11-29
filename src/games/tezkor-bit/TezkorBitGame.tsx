import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { isRapidGoalMet } from './engine';
import { getTezkorLevels } from './levels';

export default function TezkorBitGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getTezkorLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setQIdx(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setUsedHints(false);
    setLastFeedback(null);
    setOutcome(null);
    setStatusMsg(`${target.title} tayyor.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const currentQ = level.questions[qIdx]!;

  const chooseOption = (optIdx: number) => {
    if (outcome?.solved) return;
    const isRight = optIdx === currentQ.correctIdx;
    const nextCorrect = correctCount + (isRight ? 1 : 0);
    const nextAnswered = answeredCount + 1;
    setCorrectCount(nextCorrect);
    setAnsweredCount(nextAnswered);

    if (isRight) {
      playSound('tap');
      setLastFeedback(`Toʻgʻri! ${currentQ.explanation}`);
    } else {
      playSound('softError');
      setLastFeedback(`Aniqrogʻi: ${currentQ.options[currentQ.correctIdx]}. ${currentQ.explanation}`);
    }

    if (qIdx + 1 >= level.questions.length) {
      if (isRapidGoalMet(nextCorrect, level.targetCorrect)) {
        playSound('chime');
        fireGirihConfetti();
        recordGameSolve('tezkor-bit', level.id, nextAnswered, 3200, {
          unassisted: !usedHints,
          skillId: 'tezkor-bit',
        });
        setOutcome({ solved: true, parMet: nextCorrect === level.questions.length });
        setStatusMsg(`${nextCorrect}/${level.questions.length} toʻgʻri javob!`);
      } else {
        setStatusMsg(`${nextCorrect}/${level.questions.length} — kamida ${level.targetCorrect} ta toʻgʻri kerak. Qayta urining.`);
        setQIdx(0);
        setCorrectCount(0);
        setAnsweredCount(0);
      }
    } else {
      setQIdx(qIdx + 1);
    }
  };

  const gameProgress = progress.value.games['tezkor-bit'] ?? {};

  return (
    <GameShell
      title="Tezkor mantiq"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={answeredCount}
      parSteps={level.questions.length}
      stepsUnit="savol"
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
              navigate(`/oyin/tezkor-bit?level=${next.id}`, { replace: true });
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

      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-[var(--info-ink)]">{level.topicLabel}</p>
            <p className="text-sm font-bold text-[var(--on-surface-muted)]">
              Savol {qIdx + 1}/{level.questions.length} · Toʻgʻri: {correctCount} (maqsad {level.targetCorrect})
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] text-xs font-bold text-[var(--on-surface)]">
            Vaqtsiz mashq
          </span>
        </div>

        <div className="rounded-[var(--r-card)] border-2 border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
          <div className="text-xs font-extrabold text-[var(--accent-ink)]">{currentQ.topic}</div>
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{currentQ.prompt}</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => chooseOption(idx)}
                className="min-h-[48px] px-4 py-2.5 rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface-raised)] text-left text-sm font-bold text-[var(--on-surface)] hover:border-[var(--accent)] cursor-pointer"
              >
                {idx + 1}. {opt}
              </button>
            ))}
          </div>
        </div>

        {lastFeedback && (
          <p className="text-sm font-bold text-[var(--info-ink)]">{lastFeedback}</p>
        )}
      </section>
    </GameShell>
  );
}

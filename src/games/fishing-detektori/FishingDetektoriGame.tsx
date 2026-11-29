import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { evaluatePhishingInspection } from './engine';
import { getPhishingLevels } from './levels';

export default function FishingDetektoriGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getPhishingLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [flagged, setFlagged] = useState<string[]>([]);
  const [falsePositives, setFalsePositives] = useState(0);
  const [note, setNote] = useState('');
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);

  const resetForLevel = useCallback((idx: number) => {
    setFlagged([]);
    setFalsePositives(0);
    setUsedHints(false);
    setOutcome(null);
    setNote(`${levels[idx]!.channel} xabarini diqqat bilan tekshiring.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const togglePart = useCallback((partId: string) => {
    if (outcome?.solved) return;
    const part = level.parts.find((p) => p.id === partId);
    if (!part) return;
    if (flagged.includes(partId)) {
      setFlagged((prev) => prev.filter((id) => id !== partId));
      return;
    }
    if (part.isRedFlag) {
      playSound('success');
      setFlagged((prev) => [...prev, partId]);
      setNote(`Toʻgʻri topildi: ${part.reason}`);
    } else {
      playSound('softError');
      setFalsePositives((fp) => fp + 1);
      setNote(`Soxta ogohlantirish: ${part.reason}`);
    }
  }, [outcome, level.parts, flagged]);

  const submitVerdict = useCallback((verdictIsPhish: boolean) => {
    if (outcome?.solved) return;
    const res = evaluatePhishingInspection(level, flagged, verdictIsPhish, falsePositives);
    if (res.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('fishing-detektori', level.id, falsePositives, 3000, {
        unassisted: !usedHints,
        skillId: 'fishing-detektori',
      });
      setOutcome({ solved: true, parMet: res.parMet });
      setNote('Aniq tahlil! Xabar holati toʻgʻri aniqlandi.');
    } else {
      playSound('softError');
      setFalsePositives((fp) => fp + 1);
      setNote(res.error ?? 'Qayta tekshiring.');
    }
  }, [outcome, level, flagged, falsePositives, usedHints]);

  const gameProgress = progress.value.games['fishing-detektori'] ?? {};

  return (
    <GameShell
      title="Fishing detektori"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={falsePositives}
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
              navigate(`/oyin/fishing-detektori?level=${next.id}`, { replace: true });
            }
          : null
      }
      statusMessage={note}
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

      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4 shadow-[var(--sh-2)]">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--on-surface-muted)]">
          <span>Kanal: {level.channel}</span>
          <span>Shubhali qismlarni bosing (boʻlsa), soʻng hukm chiqaring</span>
        </div>

        <div className="space-y-3">
          {level.parts.map((part) => {
            const marked = flagged.includes(part.id);
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => togglePart(part.id)}
                aria-pressed={marked}
                className={`w-full text-left rounded-[var(--r-card)] border-2 p-4 cursor-pointer transition-colors ${
                  marked
                    ? 'border-[var(--warn)] bg-[var(--surface-inset)]'
                    : 'border-[var(--line-strong)] bg-[var(--surface)]'
                }`}
              >
                <div className="text-xs font-extrabold uppercase text-[var(--on-surface-muted)]">
                  {part.label} {marked ? '— Xavfli deb belgilandi' : ''}
                </div>
                <div className="text-base font-bold text-[var(--on-surface)] mt-1 break-all">
                  {part.text}
                </div>
              </button>
            );
          })}
        </div>

        {note && (
          <p role="status" className="text-sm font-bold text-[var(--info-ink)]">
            {note}
          </p>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => submitVerdict(true)}
            className="ws-key bg-[var(--warn)] text-white border-[var(--c-coral-depth)] text-sm"
          >
            Xavfli (Fishing!)
          </button>
          <button
            type="button"
            onClick={() => submitVerdict(false)}
            className="ws-key ws-key--glaze text-sm"
          >
            Xavfsiz (Halol xabar)
          </button>
        </div>
      </section>
    </GameShell>
  );
}

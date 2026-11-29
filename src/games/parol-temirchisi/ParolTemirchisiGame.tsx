import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { analyzePassword, WORD_DICE_TOKENS } from './engine';
import { getPasswordLevels } from './levels';

export default function ParolTemirchisiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getPasswordLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [pwd, setPwd] = useState('');
  const [edits, setEdits] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setPwd('');
    setEdits(0);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const analysis = analyzePassword(level, pwd);

  const appendToken = (tok: string) => {
    playSound('tap');
    setEdits((e) => e + 1);
    setPwd((prev) => (prev ? `${prev}-${tok}` : tok));
  };

  const handleConfirm = () => {
    if (!analysis.allPassed) {
      playSound('softError');
      setStatusMsg('Barcha talablar hali bajarilmadi.');
      return;
    }
    playSound('chime');
    fireGirihConfetti();
    recordGameSolve('parol-temirchisi', level.id, Math.max(1, edits), 3200, {
      unassisted: !usedHints,
      skillId: 'parol-temirchisi',
    });
    setOutcome({ solved: true, parMet: edits <= 6 });
    setStatusMsg('Mustahkam parol tayyorlandi!');
  };

  const gameProgress = progress.value.games['parol-temirchisi'] ?? {};

  return (
    <GameShell
      title="Parol ustaxonasi"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={analysis.entropyBits}
      parSteps={level.minEntropyBits}
      stepsUnit="bit"
      canUndo={pwd.length > 0}
      onUndo={() => setPwd((p) => p.slice(0, -1))}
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
              navigate(`/oyin/parol-temirchisi?level=${next.id}`, { replace: true });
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
          <div className="space-y-1.5">
            <label htmlFor="pwd-forge-input" className="text-xs font-bold uppercase tracking-wider text-[var(--c-chalk-muted)]">
              Parol yoki ibora yigʻing (uzunlik hiylalardan kuchliroq!)
            </label>
            <input
              id="pwd-forge-input"
              type="text"
              value={pwd}
              onInput={(e) => {
                setPwd((e.target as HTMLInputElement).value);
                setEdits((ed) => ed + 1);
              }}
              placeholder="Masalan: Bulut-Anor-84"
              className="w-full min-h-[52px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3.5 ws-mono text-lg font-bold text-[#EAF2FF]"
            />
          </div>

          <div className="rounded-[var(--r-card)] bg-[#082447] p-3.5 space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Taxminiy buzish vaqti:</span>
              <span className="text-[#19B7A6]">{analysis.crackTimeLabel}</span>
            </div>
            <div className="h-3 rounded-full bg-[#0B3566] overflow-hidden">
              <div
                className="h-full transition-all"
                style={{
                  width: `${Math.min(100, Math.round((analysis.entropyBits / 85) * 100))}%`,
                  backgroundColor: analysis.allPassed ? '#19B7A6' : '#F5A800',
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[var(--c-chalk-muted)]">Tez soʻz gʻishtlari (bosib qoʻshing):</p>
            <div className="flex flex-wrap gap-2">
              {WORD_DICE_TOKENS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => appendToken(w)}
                  className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] text-xs font-bold text-[#EAF2FF] cursor-pointer"
                >
                  +{w}
                </button>
              ))}
              <button
                type="button"
                onClick={() => appendToken('74')}
                className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] text-xs font-bold text-[#F5A800] cursor-pointer"
              >
                +74
              </button>
              <button
                type="button"
                onClick={() => appendToken('Kumush')}
                className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] text-xs font-bold text-[#19B7A6] cursor-pointer"
              >
                +Kumush
              </button>
            </div>
          </div>

          <button type="button" onClick={handleConfirm} disabled={!analysis.allPassed} className="ws-key ws-key--glaze w-full text-sm">
            Parolni tasdiqlash
          </button>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Talablar tekshiruvi</h2>
          <ul className="space-y-2">
            {analysis.checks.map((chk) => (
              <li
                key={chk.label}
                className={`rounded-[var(--r-card)] border-2 px-3 py-2 text-sm font-bold ${
                  chk.ok
                    ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                    : 'border-[var(--line)] bg-[var(--surface)] text-[var(--on-surface-muted)]'
                }`}
              >
                {chk.ok ? '✓ ' : '○ '}
                {chk.label}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </GameShell>
  );
}

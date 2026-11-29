import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { runConveyorProgram, type ConveyorRunResult, type ParcelBin } from './engine';
import { getConveyorLevels } from './levels';
import { PlayIcon, StepForwardIcon } from '@/ui/icons';

interface SiklKonveyeriGameProps {
  initialLevelId?: string;
}

export default function SiklKonveyeriGame({ initialLevelId }: SiklKonveyeriGameProps): JSX.Element {
  const levels = useMemo(() => getConveyorLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const starterCode = useMemo(
    () => level.presetTemplates[0]?.code ?? 'yubor("A")',
    [level]
  );

  const [code, setCode] = useState(starterCode);
  const [history, setHistory] = useState<string[]>([]);
  const [runResult, setRunResult] = useState<ConveyorRunResult | null>(null);
  const [shownCount, setShownCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback(
    (idx: number) => {
      const target = levels[idx]!;
      setCode(target.presetTemplates[0]?.code ?? 'yubor("A")');
      setHistory([]);
      setRunResult(null);
      setShownCount(0);
      setPlaying(false);
      setUsedHints(false);
      setOutcome(null);
      setStatusMsg(`${target.title} topshirigʻi ochildi.`);
    },
    [levels]
  );

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const updateCode = useCallback(
    (next: string) => {
      setHistory((prev) => [...prev.slice(-20), code]);
      setCode(next);
      setRunResult(null);
      setShownCount(0);
      setPlaying(false);
      setOutcome(null);
    },
    [code]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setCode(prev);
    setRunResult(null);
    setShownCount(0);
    setPlaying(false);
    setOutcome(null);
  }, [history]);

  const handleRestart = useCallback(() => {
    setHistory([]);
    setCode(starterCode);
    setRunResult(null);
    setShownCount(0);
    setPlaying(false);
    setOutcome(null);
  }, [starterCode]);

  const runSimulation = useCallback(
    (stepMode = false) => {
      const res = runConveyorProgram(level, code);
      setRunResult(res);
      if (res.error && res.snapshots.length === 0) {
        playSound('softError');
        setStatusMsg(res.error);
        return;
      }

      if (stepMode) {
        const nextCount = Math.min(res.snapshots.length, shownCount + 1);
        setShownCount(nextCount);
        setPlaying(false);
        const last = res.snapshots[nextCount - 1];
        if (last) {
          setStatusMsg(`Quti #${last.parcel.id} -> ${last.routedBin}`);
        }
        if (nextCount === res.snapshots.length && res.solved) {
          playSound('chime');
          fireGirihConfetti();
          recordGameSolve('sikl-konveyeri', level.id, res.lineCount, 4000, {
            unassisted: !usedHints,
            skillId: 'sikl-konveyeri',
          });
          setOutcome({ solved: true, parMet: res.parMet });
        }
        return;
      }

      setShownCount(0);
      setPlaying(true);
    },
    [level, code, shownCount, usedHints]
  );

  useEffect(() => {
    if (!playing || !runResult) return;
    if (shownCount >= runResult.snapshots.length) {
      setPlaying(false);
      if (runResult.solved) {
        playSound('chime');
        fireGirihConfetti();
        recordGameSolve(
          'sikl-konveyeri',
          level.id,
          runResult.lineCount,
          Math.max(1500, runResult.snapshots.length * 450),
          { unassisted: !usedHints, skillId: 'sikl-konveyeri' }
        );
        setOutcome({ solved: true, parMet: runResult.parMet });
        setStatusMsg(`Barcha ${runResult.totalCount} quti toʻgʻri ajratildi!`);
      } else {
        playSound('softError');
        setStatusMsg(runResult.error ?? 'Qoidani tekshiring.');
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setShownCount((c) => c + 1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [playing, shownCount, runResult, level.id]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'enter') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        runSimulation(false);
      } else if (k === 'z') {
        e.preventDefault();
        handleUndo();
      } else if (k === 'r') {
        e.preventDefault();
        handleRestart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runSimulation, handleUndo, handleRestart]);

  const visibleSnaps = runResult ? runResult.snapshots.slice(0, shownCount) : [];
  const binCounts: Record<ParcelBin, number> = { A: 0, B: 0, Rad: 0 };
  for (const s of visibleSnaps) {
    binCounts[s.routedBin] += 1;
  }

  const lineCount = code.split('\n').filter((l) => l.trim() && l.trim() !== '}').length;
  const gameProgress = progress.value.games['sikl-konveyeri'] ?? {};

  return (
    <GameShell
      title="Sikl konveyeri"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={lineCount}
      parSteps={level.parLines}
      canUndo={history.length > 0}
      onUndo={handleUndo}
      onRestart={handleRestart}
      hints={level.hints}
      onHintUsed={() => setUsedHints(true)}
      outcome={outcome}
      onReplay={() => resetForLevel(levelIdx)}
      onNextLevel={
        levelIdx < levels.length - 1
          ? () => {
              const next = levels[levelIdx + 1]!;
              setLevelIdx(levelIdx + 1);
              navigate(`/oyin/sikl-konveyeri?level=${next.id}`, { replace: true });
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
              aria-current={active ? 'true' : undefined}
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
        {/* Conveyor Stage */}
        <section
          aria-label="Konveyer liniyasi"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)] space-y-4"
        >
          <p className="text-base font-bold text-[var(--on-surface)]">{level.prompt}</p>

          {/* Parcel queue visualization */}
          <div className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] border border-[var(--line)] p-3 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-muted)]">
              Konveyer navbatidagi qutilar
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {level.parcels.map((p, idx) => {
                const snap = visibleSnaps[idx];
                const stateCls = !snap
                  ? 'border-[var(--line-strong)] bg-[var(--surface-raised)]'
                  : snap.correct
                    ? 'border-[var(--ok)] bg-[#0f4544]'
                    : 'border-[var(--warn)] bg-[#4f221a]';
                return (
                  <div key={p.id} className={`rounded-lg border-2 p-2.5 text-xs ${stateCls}`}>
                    <div className="flex items-center justify-between font-bold text-[var(--on-surface)]">
                      <span>#{p.id} · {p.tur}</span>
                      <span className="ws-tabular">{p.yuk} kg</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[var(--on-surface-muted)]">
                      <span>{p.butun ? 'butun' : 'buzuq'}</span>
                      <span className="font-bold text-[var(--reward)]">
                        {snap ? `→ ${snap.routedBin}` : `Maqsad: ${p.expectedBin}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Output Bins */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            {(['A', 'B', 'Rad'] as ParcelBin[]).map((bin) => (
              <div
                key={bin}
                className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border-2 border-[var(--line-strong)] p-3"
              >
                <div className="text-sm font-extrabold text-[var(--on-surface)]">{bin} qatori</div>
                <div className="text-2xl font-extrabold text-[var(--info-ink)] ws-tabular mt-1">
                  {binCounts[bin]}
                </div>
              </div>
            ))}
          </div>

          {runResult?.error && !playing && !runResult.solved && (
            <div role="alert" className="text-sm font-bold text-[var(--warn-ink)]">
              {runResult.error}
            </div>
          )}
        </section>

        {/* Rule Editor */}
        <section
          aria-label="Konveyer qoidasi"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)] space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--on-surface)]">Har bir quti uchun Algo kodi</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => runSimulation(true)}
                className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
              >
                <StepForwardIcon size={16} />
                <span>Qadam</span>
              </button>
              <button
                type="button"
                onClick={() => runSimulation(false)}
                className="ws-key ws-key--glaze min-h-[48px] px-4 py-1.5 text-sm"
              >
                <PlayIcon size={16} />
                <span>Sinab koʻrish</span>
              </button>
            </div>
          </div>

          <div className="text-xs text-[var(--on-surface-muted)] ws-mono">
            Oʻzgaruvchilar: yuk (son), tur (&quot;meva&quot;|&quot;kitob&quot;|&quot;shisha&quot;), butun (rost/yolgon), indeks (1..N)
          </div>

          {level.presetTemplates.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {level.presetTemplates.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    playSound('tap');
                    updateCode(tpl.code);
                  }}
                  className="ws-key min-h-[48px] px-3 py-1.5 text-xs bg-[var(--surface)] text-[var(--on-surface)]"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="sr-only" htmlFor="conveyor-code-editor">
              Konveyer Algo kodi
            </label>
            <textarea
              id="conveyor-code-editor"
              value={code}
              rows={9}
              spellcheck={false}
              onInput={(e) => updateCode((e.target as HTMLTextAreaElement).value)}
              className="w-full rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border border-[var(--line-strong)] p-3 ws-mono text-sm leading-relaxed"
            />
          </div>
        </section>
      </div>
    </GameShell>
  );
}

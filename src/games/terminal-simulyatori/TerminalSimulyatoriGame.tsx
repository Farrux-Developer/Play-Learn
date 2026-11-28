import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameResult } from '@/engine/store';
import { GameShell } from '../GameShell';
import { cloneFs, execTerminalCommand, type FsState } from './engine';
import { getTerminalLevels } from './levels';

export default function TerminalSimulyatoriGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getTerminalLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [fs, setFs] = useState<FsState>(() => cloneFs(level.initialFs));
  const [cmdInput, setCmdInput] = useState('');
  const [log, setLog] = useState<Array<{ cmd: string; out: string; err?: string }>>([]);
  const [history, setHistory] = useState<FsState[]>([]);
  const [outcome, setOutcome] = useState<{ solved: boolean; stars: 1 | 2 | 3; xpAwarded: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setFs(cloneFs(target.initialFs));
    setCmdInput('');
    setLog([]);
    setHistory([]);
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const runCommandText = (raw: string) => {
    if (!raw.trim() || outcome?.solved) return;
    const res = execTerminalCommand(fs, raw);
    const nextLog = [...log, { cmd: raw.trim(), out: res.output, err: res.error }];
    setHistory((h) => [...h.slice(-20), fs]);
    setFs(res.nextFs);
    setLog(nextLog);
    setCmdInput('');

    if (res.error) {
      playSound('softError');
      setStatusMsg(res.error);
      return;
    }

    const outs = nextLog.map((l) => l.out).filter(Boolean);
    if (level.checkSolved(res.nextFs, outs)) {
      const stars: 1 | 2 | 3 = nextLog.length <= level.parCommands + 1 ? 3 : nextLog.length <= level.parCommands + 3 ? 2 : 1;
      playSound('star');
      fireGirihConfetti();
      const rec = recordGameResult('terminal-simulyatori', level.id, stars, nextLog.length, 3200, {
        isDailyChallenge: level.id === 'kunlik',
      });
      setOutcome({ solved: true, stars, xpAwarded: rec.xpAwarded });
      setStatusMsg('Topshiriq bajarildi!');
    } else {
      playSound('tap');
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setFs(prev);
    setLog((l) => l.slice(0, -1));
  };

  const gameProgress = progress.value.games['terminal-simulyatori'] ?? {};

  return (
    <GameShell
      title="Terminal simulyatori"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={log.length}
      parSteps={level.parCommands}
      stepsUnit="buyruq"
      canUndo={history.length > 0}
      onUndo={handleUndo}
      onRestart={() => resetForLevel(levelIdx)}
      hints={level.hints}
      outcome={outcome}
      onReplay={() => resetForLevel(levelIdx)}
      onNextLevel={
        levelIdx < levels.length - 1
          ? () => {
              const next = levels[levelIdx + 1]!;
              setLevelIdx(levelIdx + 1);
              navigate(`/oyin/terminal-simulyatori?level=${next.id}`, { replace: true });
            }
          : null
      }
      statusMessage={statusMsg}
    >
      <div className="flex flex-wrap gap-2" aria-label="Darajalar roʻyxati">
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
              {rec ? ` ★${rec.stars}` : ''}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <p className="text-sm font-bold text-[#F5A800]">{level.mission}</p>

          <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] p-3.5 min-h-[160px] ws-mono text-xs space-y-1.5">
            {log.length === 0 && (
              <div className="text-[var(--c-chalk-muted)]">
                Buyruq kiriting (masalan: ls, cd, mkdir, touch, cat, cp, rm, pwd)
              </div>
            )}
            {log.map((entry, idx) => (
              <div key={idx} className="space-y-0.5">
                <div className="text-[#19B7A6]">$ {entry.cmd}</div>
                {entry.out && <div className="text-[#EAF2FF] pl-3">{entry.out}</div>}
                {entry.err && <div className="text-[#E4572E] pl-3">{entry.err}</div>}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommandText(cmdInput);
            }}
            className="flex flex-wrap gap-2"
          >
            <span className="min-h-[48px] flex items-center px-3 rounded-[var(--r-card)] bg-[#082447] ws-mono text-xs font-bold text-[#19B7A6]">
              {fs.cwd} $
            </span>
            <label htmlFor="cli-input" className="sr-only">
              Terminal buyrugʻi
            </label>
            <input
              id="cli-input"
              type="text"
              value={cmdInput}
              onInput={(e) => setCmdInput((e.target as HTMLInputElement).value)}
              placeholder="mkdir sayt"
              className="flex-1 min-w-[160px] min-h-[48px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3 ws-mono text-sm font-bold text-[#EAF2FF]"
            />
            <button type="submit" className="ws-key ws-key--glaze text-sm">
              Bajarish
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {level.quickCommands.map((qc) => (
              <button
                key={qc}
                type="button"
                onClick={() => runCommandText(qc)}
                className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] ws-mono text-xs font-bold text-[#EAF2FF] cursor-pointer"
              >
                {qc}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Jonli fayl tizimi</h2>
          <p className="text-xs font-bold text-[var(--info-ink)] ws-mono">Joriy: {fs.cwd}</p>
          <ul className="space-y-1 ws-mono text-xs text-[var(--on-surface)]">
            {fs.dirs.map((d) => (
              <li key={d} className="font-bold">[papka] {d}</li>
            ))}
            {Object.keys(fs.files).map((f) => (
              <li key={f} className="text-[var(--on-surface-muted)]">[fayl] {f}</li>
            ))}
          </ul>
        </section>
      </div>
    </GameShell>
  );
}

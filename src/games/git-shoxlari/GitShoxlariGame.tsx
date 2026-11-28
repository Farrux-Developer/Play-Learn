import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameResult } from '@/engine/store';
import { GameShell } from '../GameShell';
import { cloneGitState, execGitCommand, type GitState } from './engine';
import { getGitLevels } from './levels';

export default function GitShoxlariGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getGitLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [gitState, setGitState] = useState<GitState>(() => cloneGitState(level.initialState));
  const [history, setHistory] = useState<GitState[]>([]);
  const [log, setLog] = useState<Array<{ cmd: string; out: string; err?: string }>>([]);
  const [cmdInput, setCmdInput] = useState('');
  const [outcome, setOutcome] = useState<{ solved: boolean; stars: 1 | 2 | 3; xpAwarded: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setGitState(cloneGitState(target.initialState));
    setHistory([]);
    setLog([]);
    setCmdInput('');
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const runCmd = (raw: string) => {
    if (!raw.trim() || outcome?.solved) return;
    const res = execGitCommand(gitState, raw);
    const nextLog = [...log, { cmd: raw.trim(), out: res.output, err: res.error }];
    setHistory((h) => [...h.slice(-20), gitState]);
    setGitState(res.nextState);
    setLog(nextLog);
    setCmdInput('');

    if (res.error) {
      playSound('softError');
      setStatusMsg(res.error);
      return;
    }

    if (level.checkSolved(res.nextState)) {
      const stars: 1 | 2 | 3 = nextLog.length <= level.parCommands + 1 ? 3 : nextLog.length <= level.parCommands + 3 ? 2 : 1;
      playSound('star');
      fireGirihConfetti();
      const rec = recordGameResult('git-shoxlari', level.id, stars, nextLog.length, 3200, {
        isDailyChallenge: level.id === 'kunlik',
      });
      setOutcome({ solved: true, stars, xpAwarded: rec.xpAwarded });
      setStatusMsg('Git grafigi toʻgʻri yakunlandi!');
    } else {
      playSound('tap');
      setStatusMsg(res.output);
    }
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setGitState(history[history.length - 1]!);
    setHistory((h) => h.slice(0, -1));
    setLog((l) => l.slice(0, -1));
  };

  const gameProgress = progress.value.games['git-shoxlari'] ?? {};

  return (
    <GameShell
      title="Git shoxlari"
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
              navigate(`/oyin/git-shoxlari?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Commit daraxti</h2>
            <span className="text-xs font-extrabold text-[var(--info-ink)] ws-mono">
              HEAD → {gitState.headBranch} ({gitState.branches[gitState.headBranch]})
            </span>
          </div>
          <p className="text-sm font-bold text-[var(--on-surface-muted)]">{level.mission}</p>

          <ul className="space-y-2">
            {gitState.commits.map((c) => {
              const pointingBranches = Object.entries(gitState.branches)
                .filter(([, cid]) => cid === c.id)
                .map(([b]) => b);
              return (
                <li
                  key={c.id}
                  className="rounded-[var(--r-card)] border-2 border-[var(--line)] bg-[var(--surface)] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-2 py-0.5 rounded bg-[var(--c-blueprint-deep)] text-[#EAF2FF] ws-mono text-xs font-extrabold">
                      {c.id}
                    </span>
                    <span className="text-sm font-bold text-[var(--on-surface)]">{c.message}</span>
                    {c.parents.length > 0 && (
                      <span className="text-xs text-[var(--on-surface-muted)] ws-mono">
                        ← {c.parents.join(' + ')}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pointingBranches.map((b) => (
                      <span
                        key={b}
                        className={`px-2 py-0.5 rounded text-xs font-extrabold ws-mono border ${
                          b === gitState.headBranch
                            ? 'bg-[var(--ok-wash)] text-[var(--ok-ink)] border-[var(--ok)]'
                            : 'bg-[var(--surface-inset)] text-[var(--on-surface)] border-[var(--line-strong)]'
                        }`}
                      >
                        {b === gitState.headBranch ? `HEAD:${b}` : b}
                      </span>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <h2 className="text-base font-extrabold">Git buyruqlar paneli</h2>

          <div className="rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)] p-3 min-h-[120px] ws-mono text-xs space-y-1">
            {log.length === 0 && (
              <div className="text-[var(--c-chalk-muted)]">
                Masalan: git checkout -b ranglar, git commit palitra, git merge ranglar
              </div>
            )}
            {log.map((l, i) => (
              <div key={i}>
                <div className="text-[#19B7A6]">$ {l.cmd}</div>
                {l.out && <div className="text-[#EAF2FF] pl-2">{l.out}</div>}
                {l.err && <div className="text-[#E4572E] pl-2">{l.err}</div>}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCmd(cmdInput);
            }}
            className="flex flex-wrap gap-2"
          >
            <label htmlFor="git-cmd-input" className="sr-only">
              Git buyrugʻi
            </label>
            <input
              id="git-cmd-input"
              type="text"
              value={cmdInput}
              onInput={(e) => setCmdInput((e.target as HTMLInputElement).value)}
              placeholder="git branch ..."
              className="flex-1 min-w-[170px] min-h-[48px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3 ws-mono text-sm font-bold text-[#EAF2FF]"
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
                onClick={() => runCmd(qc)}
                className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] ws-mono text-xs font-bold text-[#EAF2FF] cursor-pointer"
              >
                {qc}
              </button>
            ))}
          </div>
        </section>
      </div>
    </GameShell>
  );
}

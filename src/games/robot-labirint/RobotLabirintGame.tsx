import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameResult } from '@/engine/store';
import { GameShell } from '../GameShell';
import { countCodeLines, runRobotProgram, type RobotPos, type RobotRunResult } from './engine';
import { getRobotLevels } from './levels';
import { PlayIcon, StepForwardIcon } from '@/ui/icons';

interface RobotLabirintGameProps {
  initialLevelId?: string;
}

export default function RobotLabirintGame({ initialLevelId }: RobotLabirintGameProps): JSX.Element {
  const levels = useMemo(() => getRobotLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [mode, setMode] = useState<'blocks' | 'code'>('blocks');
  const [code, setCode] = useState<string>(level.order === 1 ? 'yur()\nyur()' : 'yur()');
  const [history, setHistory] = useState<string[]>([]);
  const [runResult, setRunResult] = useState<RobotRunResult | null>(null);
  const [animStep, setAnimStep] = useState(0);
  const [playingAnim, setPlayingAnim] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; stars: 1 | 2 | 3; xpAwarded: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback(
    (idx: number) => {
      const target = levels[idx]!;
      const starter = target.order === 1 ? 'yur()\nyur()' : '';
      setCode(starter);
      setHistory([]);
      setRunResult(null);
      setAnimStep(0);
      setPlayingAnim(false);
      setOutcome(null);
      setStatusMsg(`${target.title} darajasi ochildi.`);
    },
    [levels]
  );

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const pushCodeChange = useCallback((nextCode: string) => {
    setHistory((prev) => [...prev.slice(-24), code]);
    setCode(nextCode);
    setRunResult(null);
    setAnimStep(0);
    setPlayingAnim(false);
    setOutcome(null);
  }, [code]);

  const appendCommand = useCallback(
    (snippet: string) => {
      playSound('tap');
      const next = code.trim() ? `${code.trimEnd()}\n${snippet}` : snippet;
      pushCodeChange(next);
    },
    [code, pushCodeChange]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setCode(prev);
    setRunResult(null);
    setAnimStep(0);
    setPlayingAnim(false);
    setOutcome(null);
  }, [history]);

  const handleRestart = useCallback(() => {
    setHistory([]);
    setCode(level.order === 1 ? 'yur()\nyur()' : '');
    setRunResult(null);
    setAnimStep(0);
    setPlayingAnim(false);
    setOutcome(null);
    setStatusMsg('Qayta boshlandi.');
  }, [level.order]);

  const executeProgram = useCallback(
    (stepOnly = false) => {
      if (!code.trim()) {
        setStatusMsg('Avval kamida bitta buyruq qoʻshing.');
        return;
      }
      const res = runRobotProgram(level, code);
      setRunResult(res);

      if (stepOnly) {
        const nextStep = Math.min(res.snapshots.length - 1, animStep + 1);
        setAnimStep(nextStep);
        setPlayingAnim(false);
        const snap = res.snapshots[nextStep];
        if (snap) setStatusMsg(snap.note);
        if (nextStep === res.snapshots.length - 1 && res.solved) {
          playSound('star');
          fireGirihConfetti();
          const rec = recordGameResult('robot-labirint', level.id, res.stars, res.lineCount, 4200, {
            isDailyChallenge: level.id === 'kunlik',
          });
          setOutcome({ solved: true, stars: res.stars, xpAwarded: rec.xpAwarded });
        } else if (res.crashed || (nextStep === res.snapshots.length - 1 && !res.solved)) {
          playSound('softError');
        }
        return;
      }

      setAnimStep(0);
      setPlayingAnim(true);
    },
    [code, level, animStep]
  );

  // Animate stepped snapshots smoothly when playingAnim is active
  useEffect(() => {
    if (!playingAnim || !runResult) return;
    const lastIdx = runResult.snapshots.length - 1;
    if (animStep >= lastIdx) {
      setPlayingAnim(false);
      if (runResult.solved) {
        playSound('star');
        fireGirihConfetti();
        const rec = recordGameResult(
          'robot-labirint',
          level.id,
          runResult.stars,
          runResult.lineCount,
          Math.max(1500, runResult.snapshots.length * 400),
          { isDailyChallenge: level.id === 'kunlik' }
        );
        setOutcome({ solved: true, stars: runResult.stars, xpAwarded: rec.xpAwarded });
        setStatusMsg(`Gʻalaba! ${runResult.stars} yulduz!`);
      } else {
        playSound('softError');
        setStatusMsg(runResult.error ?? 'Qayta urinib koʻring.');
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setAnimStep((prev) => prev + 1);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [playingAnim, animStep, runResult, level.id]);

  // Keyboard shortcuts for fast tactile playability
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        appendCommand('yur()');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        appendCommand('chap()');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        appendCommand('ong()');
      } else if (k === ' ' || k === 'enter') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        e.preventDefault();
        executeProgram(false);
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
  }, [appendCommand, executeProgram, handleUndo, handleRestart]);

  const currentSnap = runResult
    ? runResult.snapshots[Math.min(animStep, runResult.snapshots.length - 1)]
    : undefined;
  const robotPos: RobotPos = currentSnap?.pos ?? level.start;
  const collectedSet = new Set(currentSnap?.collectedCoins ?? []);
  const wallSet = new Set(level.walls.map(([x, y]) => `${x},${y}`));
  const coinSet = new Set(level.coins.map(([x, y]) => `${x},${y}`));
  const rotationDeg = robotPos.dir * 90;
  const lineCount = countCodeLines(code);
  const gameProgress = progress.value.games['robot-labirint'] ?? {};

  return (
    <GameShell
      title="Robot labirint"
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
      outcome={outcome}
      onReplay={() => resetForLevel(levelIdx)}
      onNextLevel={
        levelIdx < levels.length - 1
          ? () => {
              const next = levels[levelIdx + 1]!;
              setLevelIdx(levelIdx + 1);
              navigate(`/oyin/robot-labirint?level=${next.id}`, { replace: true });
            }
          : null
      }
      statusMessage={statusMsg}
    >
      {/* Level strip selector */}
      <div className="flex flex-wrap gap-2" aria-label="Darajalar roʻyxati">
        {levels.map((lvl, idx) => {
          const rec = gameProgress[lvl.id];
          const active = idx === levelIdx;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLevelIdx(idx)}
              aria-current={active ? 'true' : undefined}
              className={`min-w-[48px] min-h-[48px] px-3 rounded-[var(--r-card)] border-2 font-bold text-sm ws-tabular cursor-pointer transition-colors ${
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

      {/* Main blueprint stage + command workshop */}
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] items-start">
        {/* SVG Maze Stage */}
        <section
          aria-label="Labirint maydoni"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)]"
        >
          <svg
            viewBox={`0 0 ${level.width * 60} ${level.height * 60}`}
            className="w-full max-w-[540px] mx-auto block rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] border border-[var(--line-strong)]"
            role="img"
            aria-label={`${level.width}x${level.height} robot labirint maydoni`}
          >
            {Array.from({ length: level.height }, (_, y) =>
              Array.from({ length: level.width }, (_, x) => {
                const key = `${x},${y}`;
                const isWall = wallSet.has(key);
                const isGoal = level.goal.x === x && level.goal.y === y;
                const hasCoin = coinSet.has(key) && !collectedSet.has(key);
                return (
                  <g key={key} transform={`translate(${x * 60}, ${y * 60})`}>
                    <rect
                      x="2"
                      y="2"
                      width="56"
                      height="56"
                      rx="8"
                      fill={isWall ? '#214777' : '#0B3566'}
                      stroke={isWall ? '#83D0FF' : 'rgba(234,242,255,0.18)'}
                      stroke-width={isWall ? '2' : '1'}
                    />
                    {isWall && (
                      <path
                        d="M14 14L46 46M46 14L14 46"
                        stroke="rgba(234,242,255,0.28)"
                        stroke-width="2.5"
                        stroke-linecap="round"
                      />
                    )}
                    {isGoal && (
                      <g>
                        <rect x="20" y="14" width="4" height="34" rx="2" fill="#EAF2FF" />
                        <path d="M24 14L46 22L24 30Z" fill="#19B7A6" />
                      </g>
                    )}
                    {hasCoin && (
                      <circle cx="30" cy="30" r="10" fill="#F5A800" stroke="#EAF2FF" stroke-width="2" />
                    )}
                  </g>
                );
              })
            )}

            {/* Robot marker */}
            <g
              transform={`translate(${robotPos.x * 60 + 30}, ${robotPos.y * 60 + 30}) rotate(${rotationDeg})`}
              style={{ transition: 'transform 200ms ease-out' }}
            >
              <circle
                r="19"
                fill={currentSnap?.crashed ? '#E4572E' : '#F5A800'}
                stroke="#0F1E3A"
                stroke-width="3"
              />
              <polygon points="0,-13 10,8 0,3 -10,8" fill="#0F1E3A" />
            </g>
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--on-surface-muted)]">
            <span>
              Klaviatura: <strong className="text-[var(--on-surface)]">↑/W</strong> yur,{' '}
              <strong className="text-[var(--on-surface)]">←/A</strong> chap,{' '}
              <strong className="text-[var(--on-surface)]">→/D</strong> oʻng,{' '}
              <strong className="text-[var(--on-surface)]">Space</strong> ishga tushir
            </span>
            {runResult?.error && !playingAnim && !runResult.solved && (
              <span role="alert" className="font-bold text-[var(--warn-ink)]">
                {runResult.error}
              </span>
            )}
          </div>
        </section>

        {/* Blocks <-> Algo Code Workshop */}
        <section
          aria-label="Buyruqlar ustaxonasi"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)] space-y-3"
        >
          {/* Mode switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-[var(--r-card)] bg-[var(--surface-inset)] p-1 border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setMode('blocks')}
                className={`min-h-[44px] px-3 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'blocks'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'text-[var(--on-surface)]'
                }`}
              >
                Bloklar
              </button>
              <button
                type="button"
                onClick={() => setMode('code')}
                className={`min-h-[44px] px-3 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'code'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'text-[var(--on-surface)]'
                }`}
              >
                Algo kodi
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => executeProgram(true)}
                className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
              >
                <StepForwardIcon size={16} />
                <span>Qadam</span>
              </button>
              <button
                type="button"
                onClick={() => executeProgram(false)}
                className="ws-key ws-key--glaze min-h-[48px] px-4 py-1.5 text-sm"
              >
                <PlayIcon size={16} />
                <span>Ishga tushir</span>
              </button>
            </div>
          </div>

          {/* Tactile block palette */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => appendCommand('yur()')}
              className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + yur()
            </button>
            <button
              type="button"
              onClick={() => appendCommand('chap()')}
              className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + chap()
            </button>
            <button
              type="button"
              onClick={() => appendCommand('ong()')}
              className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + ong()
            </button>
            {level.allowRepeat && (
              <button
                type="button"
                onClick={() => appendCommand('takrorla(3) {\n  yur()\n}')}
                className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--info-ink)]"
              >
                + takrorla(3)
              </button>
            )}
            {level.allowIf && (
              <button
                type="button"
                onClick={() => appendCommand('agar (oldindaBosh()) {\n  yur()\n}')}
                className="ws-key min-h-[48px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--ok-ink)]"
              >
                + agar (oldindaBosh())
              </button>
            )}
          </div>

          {mode === 'blocks' ? (
            <div className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] border border-[var(--line)] p-3 space-y-1.5 min-h-[170px]">
              {code
                .split('\n')
                .map((l) => l.trimEnd())
                .filter((l) => l.trim().length > 0)
                .map((lineText, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--line)] px-3 py-2 ws-mono text-sm text-[var(--on-surface)]"
                  >
                    <span className="truncate">{lineText}</span>
                    <button
                      type="button"
                      aria-label={`${idx + 1}-qatorni oʻchirish`}
                      onClick={() => {
                        const raw = code.split('\n').filter((l) => l.trim().length > 0);
                        raw.splice(idx, 1);
                        pushCodeChange(raw.join('\n'));
                      }}
                      className="min-w-[36px] min-h-[36px] rounded border border-[var(--line)] text-xs font-bold hover:border-[var(--warn)] cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              {lineCount === 0 && (
                <p className="text-sm text-[var(--on-surface-muted)] py-6 text-center">
                  Yuqoridagi tugmalar orqali robot buyruqlarini qoʻshing.
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="sr-only" htmlFor="robot-code-editor">
                Algo kodi muharriri
              </label>
              <textarea
                id="robot-code-editor"
                value={code}
                rows={9}
                spellcheck={false}
                onInput={(e) => pushCodeChange((e.target as HTMLTextAreaElement).value)}
                className="w-full rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border border-[var(--line-strong)] p-3 ws-mono text-sm leading-relaxed"
              />
            </div>
          )}

          {level.order === 1 && (
            <p className="text-xs text-[var(--on-surface-muted)]">
              Maslahat: hozir 2 ta <code className="text-[var(--reward)]">yur()</code> bor — bayroqqa yetish uchun yana 1 ta <code className="text-[var(--reward)]">yur()</code> qoʻshib, &quot;Ishga tushir&quot; ni bosing.
            </p>
          )}
        </section>
      </div>
    </GameShell>
  );
}

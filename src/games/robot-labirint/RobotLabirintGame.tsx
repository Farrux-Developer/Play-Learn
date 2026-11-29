import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { CodeEditorLazy } from '@/ui/CodeEditorLazy';
import { PlayIcon, StepForwardIcon } from '@/ui/icons';
import { GameShell } from '../GameShell';
import { countCodeLines, runRobotProgram, type RobotPos, type RobotRunResult } from './engine';
import { getRobotLevels, ROBOT_WORLDS } from './levels';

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

  const [selectedWorld, setSelectedWorld] = useState<number>(level.world);
  const [mode, setMode] = useState<'blocks' | 'python'>(level.preferPython ? 'python' : 'blocks');
  const [code, setCode] = useState<string>(
    level.preferPython
      ? level.starterPython ?? '# Python buyruqlari: move(), turn_left(), turn_right(), toggle_lamp(), pick_part()\n'
      : level.starterCode ?? ''
  );
  const [history, setHistory] = useState<string[]>([]);
  const [runResult, setRunResult] = useState<RobotRunResult | null>(null);
  const [animStep, setAnimStep] = useState(0);
  const [playingAnim, setPlayingAnim] = useState(false);
  const [speedMs, setSpeedMs] = useState<120 | 260>(260);
  const [hintUsed, setHintUsed] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback(
    (idx: number) => {
      const target = levels[idx]!;
      setSelectedWorld(target.world);
      const nextMode = target.preferPython ? 'python' : 'blocks';
      setMode(nextMode);
      const starter =
        nextMode === 'python'
          ? target.starterPython ?? '# move(), turn_left(), turn_right(), toggle_lamp(), pick_part()\n'
          : target.starterCode ?? '';
      setCode(starter);
      setHistory([]);
      setRunResult(null);
      setAnimStep(0);
      setPlayingAnim(false);
      setHintUsed(false);
      setOutcome(null);
      setStatusMsg(`${target.title} topshirigʻi ochildi.`);
    },
    [levels]
  );

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const pushCodeChange = useCallback(
    (nextCode: string) => {
      setHistory((prev) => [...prev.slice(-24), code]);
      setCode(nextCode);
      setRunResult(null);
      setAnimStep(0);
      setPlayingAnim(false);
      setOutcome(null);
    },
    [code]
  );

  const appendCommand = useCallback(
    (algoSnippet: string, pySnippet?: string) => {
      playSound('tap');
      const snippet = mode === 'python' && pySnippet ? pySnippet : algoSnippet;
      const next = code.trim() ? `${code.trimEnd()}\n${snippet}` : snippet;
      pushCodeChange(next);
    },
    [code, mode, pushCodeChange]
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
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const finalizeSolve = useCallback(
    (res: RobotRunResult) => {
      playSound('success');
      fireGirihConfetti();
      recordGameSolve(
        'robot-labirint',
        level.id,
        res.lineCount,
        Math.max(1200, res.snapshots.length * speedMs),
        { unassisted: !hintUsed, skillId: level.skillId }
      );
      setOutcome({ solved: true, parMet: res.parMet });
      setStatusMsg('Topshiriq bajarildi!');
    },
    [hintUsed, level.id, level.skillId, speedMs]
  );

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
          finalizeSolve(res);
        } else if (res.crashed || (nextStep === res.snapshots.length - 1 && !res.solved)) {
          playSound('softError');
        }
        return;
      }

      setAnimStep(0);
      setPlayingAnim(true);
    },
    [code, level, animStep, finalizeSolve]
  );

  useEffect(() => {
    if (!playingAnim || !runResult) return;
    const lastIdx = runResult.snapshots.length - 1;
    if (animStep >= lastIdx) {
      setPlayingAnim(false);
      if (runResult.solved) {
        finalizeSolve(runResult);
      } else {
        playSound('softError');
        setStatusMsg(runResult.error ?? 'Qayta urinib koʻring.');
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setAnimStep((prev) => prev + 1);
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playingAnim, animStep, runResult, speedMs, finalizeSolve]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.closest('.cm-editor'))) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') {
        e.preventDefault();
        appendCommand('yur()', 'move()');
      } else if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        appendCommand('chap()', 'turn_left()');
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        appendCommand('ong()', 'turn_right()');
      } else if (k === 'l') {
        e.preventDefault();
        appendCommand('yoq()', 'toggle_lamp()');
      } else if (k === 'g') {
        e.preventDefault();
        appendCommand('ol()', 'pick_part()');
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
  const litSet = new Set(currentSnap?.litLamps ?? []);
  const pickedSet = new Set(currentSnap?.pickedParts ?? []);
  const wallSet = new Set(level.walls.map(([x, y]) => `${x},${y}`));
  const lampSet = new Set(level.lamps.map(([x, y]) => `${x},${y}`));
  const partSet = new Set(level.parts.map(([x, y]) => `${x},${y}`));
  const doorUnlocked = pickedSet.size >= level.parts.length;
  const rotationDeg = robotPos.dir * 90;
  const lineCount = countCodeLines(code);
  const gameProgress = progress.value.games['robot-labirint'] ?? {};
  const worldLevels = levels.filter((l) => l.world === selectedWorld);

  const linesArr = code
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  const moveBlock = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= linesArr.length) return;
    const copy = [...linesArr];
    const tmp = copy[idx]!;
    copy[idx] = copy[nextIdx]!;
    copy[nextIdx] = tmp;
    pushCodeChange(copy.join('\n'));
  };

  return (
    <GameShell
      title="Robot labirinti"
      worldTitle={level.worldTitle}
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
      onHintUsed={() => setHintUsed(true)}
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
      {/* 6 Worlds selector */}
      <div className="flex flex-wrap gap-1.5" aria-label="Dunyolar roʻyxati">
        {ROBOT_WORLDS.map((w) => {
          const active = selectedWorld === w.world;
          const solvedInWorld = levels.filter((l) => l.world === w.world && gameProgress[l.id]?.solved).length;
          const totalInWorld = levels.filter((l) => l.world === w.world).length;
          return (
            <button
              key={w.world}
              type="button"
              onClick={() => {
                setSelectedWorld(w.world);
                const firstOfWorld = levels.findIndex((l) => l.world === w.world);
                if (firstOfWorld >= 0) setLevelIdx(firstOfWorld);
              }}
              className={`min-h-[44px] px-3 py-1.5 rounded-[var(--r-card)] border-2 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                  : 'bg-[var(--surface-raised)] text-[var(--on-surface)] border-[var(--line-strong)]'
              }`}
            >
              {w.title} ({solvedInWorld}/{totalInWorld})
            </button>
          );
        })}
      </div>

      {/* Levels inside selected world */}
      <div className="flex flex-wrap gap-2" aria-label="Tanlangan dunyo topshiriqlari">
        {worldLevels.map((lvl) => {
          const idx = levels.findIndex((x) => x.id === lvl.id);
          const rec = gameProgress[lvl.id];
          const active = idx === levelIdx;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => setLevelIdx(idx)}
              aria-current={active ? 'true' : undefined}
              className={`min-w-[52px] min-h-[44px] px-3 rounded-[var(--r-card)] border-2 font-bold text-sm ws-tabular cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--c-cobalt)] text-[#FFFFFF] border-[var(--c-cobalt-deep)]'
                  : rec?.solved
                    ? 'bg-[var(--surface-raised)] text-[var(--ok-ink)] border-[var(--ok)]'
                    : 'bg-[var(--surface-raised)] text-[var(--on-surface)] border-[var(--line-strong)]'
              }`}
            >
              {lvl.id === 'kunlik' ? 'Kunlik' : `#${lvl.order}`}
              {rec?.solved ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Main blueprint stage + command workshop */}
      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr] items-start">
        {/* Samarkand Majolica SVG Maze Stage */}
        <section
          aria-label="Labirint maydoni"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)] space-y-3"
        >
          {/* World-state goals summary (no points!) */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="px-2.5 py-1 rounded bg-[var(--surface-inset)] border border-[var(--line)] text-[var(--on-surface)]">
              Maqsad: Bayroq ({level.goal.x + 1},{level.goal.y + 1})
            </span>
            {level.lamps.length > 0 && (
              <span className="px-2.5 py-1 rounded bg-[var(--surface-inset)] border border-[var(--line)] text-[var(--reward-ink)]">
                Chiroqlar: {litSet.size}/{level.lamps.length}
              </span>
            )}
            {level.parts.length > 0 && (
              <span className="px-2.5 py-1 rounded bg-[var(--surface-inset)] border border-[var(--line)] text-[var(--info-ink)]">
                Detallar: {pickedSet.size}/{level.parts.length}
              </span>
            )}
            {level.door && (
              <span className="px-2.5 py-1 rounded bg-[var(--surface-inset)] border border-[var(--line)] text-[var(--ok-ink)]">
                Eshik: {doorUnlocked ? 'Ochiq' : 'Yopiq'}
              </span>
            )}
          </div>

          <svg
            viewBox={`0 0 ${level.width * 60} ${level.height * 60}`}
            className="w-full max-w-[540px] mx-auto block rounded-[var(--r-card)] bg-[#081530] border border-[var(--line-strong)]"
            role="img"
            aria-label={`${level.width}x${level.height} robot labirint maydoni`}
          >
            {Array.from({ length: level.height }, (_, y) =>
              Array.from({ length: level.width }, (_, x) => {
                const key = `${x},${y}`;
                const isWall = wallSet.has(key);
                const isGoal = level.goal.x === x && level.goal.y === y;
                const isLamp = lampSet.has(key);
                const isLit = litSet.has(key);
                const isPart = partSet.has(key) && !pickedSet.has(key);
                const isDoor = level.door && level.door[0] === x && level.door[1] === y;

                return (
                  <g key={key} transform={`translate(${x * 60}, ${y * 60})`}>
                    <rect
                      x="2"
                      y="2"
                      width="56"
                      height="56"
                      rx="8"
                      fill={isWall ? '#1B3A9E' : '#0F244D'}
                      stroke={isWall ? '#638DF0' : 'rgba(234,242,255,0.2)'}
                      stroke-width={isWall ? '2' : '1'}
                    />
                    {/* Majolica tile accent */}
                    {isWall && (
                      <path
                        d="M30 10L50 30L30 50L10 30Z"
                        fill="none"
                        stroke="rgba(18,163,154,0.55)"
                        stroke-width="2"
                      />
                    )}
                    {isDoor && !doorUnlocked && (
                      <g>
                        <rect x="10" y="10" width="40" height="40" rx="6" fill="#5A251B" stroke="#E3A21A" stroke-width="2.5" />
                        <line x1="20" y1="12" x2="20" y2="48" stroke="#E3A21A" stroke-width="2" />
                        <line x1="40" y1="12" x2="40" y2="48" stroke="#E3A21A" stroke-width="2" />
                      </g>
                    )}
                    {isLamp && (
                      <g>
                        <circle
                          cx="30"
                          cy="30"
                          r="13"
                          fill={isLit ? '#E3A21A' : '#1A3466'}
                          stroke={isLit ? '#FFF4CC' : '#638DF0'}
                          stroke-width="2.5"
                        />
                        {isLit && <circle cx="30" cy="30" r="6" fill="#FFFFFF" />}
                      </g>
                    )}
                    {isPart && (
                      <polygon
                        points="30,15 43,23 43,37 30,45 17,37 17,23"
                        fill="#12A39A"
                        stroke="#E7FFF9"
                        stroke-width="2"
                      />
                    )}
                    {isGoal && (
                      <g>
                        <rect x="20" y="12" width="4" height="36" rx="2" fill="#F5F8FC" />
                        <path d="M24 12L46 20L24 28Z" fill="#12A39A" />
                      </g>
                    )}
                  </g>
                );
              })
            )}

            <g
              transform={`translate(${robotPos.x * 60 + 30}, ${robotPos.y * 60 + 30}) rotate(${rotationDeg})`}
              style={{ transition: 'transform 160ms ease-out' }}
            >
              <circle
                r="19"
                fill={currentSnap?.crashed ? '#C2412D' : '#E3A21A'}
                stroke="#0F1A33"
                stroke-width="3"
              />
              <polygon points="0,-13 10,8 0,3 -10,8" fill="#0F1A33" />
            </g>
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--on-surface-muted)]">
            <span>
              Klaviatura: <strong className="text-[var(--on-surface)]">↑/W</strong> yur,{' '}
              <strong className="text-[var(--on-surface)]">←/A</strong> chap,{' '}
              <strong className="text-[var(--on-surface)]">→/D</strong> oʻng,{' '}
              <strong className="text-[var(--on-surface)]">L</strong> chiroq,{' '}
              <strong className="text-[var(--on-surface)]">G</strong> detal,{' '}
              <strong className="text-[var(--on-surface)]">Space</strong> bajar
            </span>
            {runResult?.error && !playingAnim && !runResult.solved && (
              <span role="alert" className="font-bold text-[var(--warn-ink)]">
                {runResult.error}
              </span>
            )}
          </div>
        </section>

        {/* Blocks <-> Python Code Workshop */}
        <section
          aria-label="Buyruqlar ustaxonasi"
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)] space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-[var(--r-card)] bg-[var(--surface-inset)] p-1 border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setMode('blocks')}
                className={`min-h-[44px] px-3 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'blocks' ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'text-[var(--on-surface)]'
                }`}
              >
                Plitkalar
              </button>
              <button
                type="button"
                onClick={() => setMode('python')}
                className={`min-h-[44px] px-3 rounded-lg text-sm font-bold cursor-pointer ${
                  mode === 'python' ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'text-[var(--on-surface)]'
                }`}
              >
                Python kodi
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpeedMs((s) => (s === 260 ? 120 : 260))}
                className="ws-key min-h-[44px] px-2.5 py-1.5 text-xs bg-[var(--surface)] text-[var(--on-surface)]"
                title="Tezlik"
              >
                {speedMs === 120 ? '2x' : '1x'}
              </button>
              <button
                type="button"
                onClick={() => executeProgram(true)}
                className="ws-key min-h-[44px] px-3 py-1.5 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
              >
                <StepForwardIcon size={16} />
                <span>Qadam</span>
              </button>
              <button
                type="button"
                onClick={() => executeProgram(false)}
                className="ws-key ws-key--glaze min-h-[44px] px-4 py-1.5 text-sm"
              >
                <PlayIcon size={16} />
                <span>Ishga tushirish</span>
              </button>
            </div>
          </div>

          {/* Tap-tap command tiles */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => appendCommand('yur()', 'move()')}
              className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + {mode === 'python' ? 'move()' : 'yur()'}
            </button>
            <button
              type="button"
              onClick={() => appendCommand('chap()', 'turn_left()')}
              className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + {mode === 'python' ? 'turn_left()' : 'chap()'}
            </button>
            <button
              type="button"
              onClick={() => appendCommand('ong()', 'turn_right()')}
              className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--on-surface)]"
            >
              + {mode === 'python' ? 'turn_right()' : 'ong()'}
            </button>
            {level.lamps.length > 0 && (
              <button
                type="button"
                onClick={() => appendCommand('yoq()', 'toggle_lamp()')}
                className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--reward-ink)]"
              >
                + {mode === 'python' ? 'toggle_lamp()' : 'yoq()'}
              </button>
            )}
            {level.parts.length > 0 && (
              <button
                type="button"
                onClick={() => appendCommand('ol()', 'pick_part()')}
                className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--ok-ink)]"
              >
                + {mode === 'python' ? 'pick_part()' : 'ol()'}
              </button>
            )}
            {level.allowRepeat && (
              <button
                type="button"
                onClick={() =>
                  appendCommand('takrorla(3) {\n  yur()\n}', 'for _ in range(3):\n    move()')
                }
                className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--info-ink)]"
              >
                + {mode === 'python' ? 'for range(3)' : 'takrorla(3)'}
              </button>
            )}
            {level.allowIf && (
              <button
                type="button"
                onClick={() =>
                  appendCommand(
                    'agar (oldindaBosh()) {\n  yur()\n}',
                    'if front_clear():\n    move()'
                  )
                }
                className="ws-key min-h-[44px] px-3 py-1 text-xs sm:text-sm bg-[var(--surface)] text-[var(--ok-ink)]"
              >
                + {mode === 'python' ? 'if front_clear()' : 'agar (oldindaBosh())'}
              </button>
            )}
          </div>

          {mode === 'blocks' ? (
            <div className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] border border-[var(--line)] p-3 space-y-1.5 min-h-[180px]">
              {linesArr.map((lineText, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-raised)] border border-[var(--line)] px-3 py-1.5 ws-mono text-sm text-[var(--on-surface)]"
                >
                  <span className="truncate">{lineText}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`${idx + 1}-qatorni yuqoriga surish`}
                      disabled={idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      className="min-w-[34px] min-h-[34px] rounded border border-[var(--line)] text-xs font-bold cursor-pointer disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`${idx + 1}-qatorni pastga surish`}
                      disabled={idx === linesArr.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      className="min-w-[34px] min-h-[34px] rounded border border-[var(--line)] text-xs font-bold cursor-pointer disabled:opacity-40"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      aria-label={`${idx + 1}-qatorni oʻchirish`}
                      onClick={() => {
                        const raw = [...linesArr];
                        raw.splice(idx, 1);
                        pushCodeChange(raw.join('\n'));
                      }}
                      className="min-w-[34px] min-h-[34px] rounded border border-[var(--line)] text-xs font-bold hover:border-[var(--warn)] cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              {lineCount === 0 && (
                <p className="text-sm text-[#D6E4FF] py-6 text-center">
                  Yuqoridagi tugmalar orqali robot buyruqlarini qoʻshing.
                </p>
              )}
            </div>
          ) : (
            <CodeEditorLazy
              id="robot-python-editor"
              label="Python / Algo kodi (move, turn_left, turn_right, toggle_lamp, pick_part)"
              language="python"
              rows={9}
              value={code}
              onChange={(next) => pushCodeChange(next)}
            />
          )}
        </section>
      </div>
    </GameShell>
  );
}

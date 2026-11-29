import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { TREE_FOLDERS, verifyFolderDelivery } from './engine';
import { getFolderLevels } from './levels';

export default function PapkalarLabirintiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getFolderLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [pathInput, setPathInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setPathInput(levels[idx]!.mode === 'absolute' ? '/' : '');
    setHistory([]);
    setAttempts(0);
    setErrorMsg('');
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const appendSegment = useCallback((seg: string) => {
    playSound('tap');
    setHistory((h) => [...h.slice(-20), pathInput]);
    setErrorMsg('');
    if (level.mode === 'absolute' && seg.startsWith('/')) {
      setPathInput(seg);
      return;
    }
    const clean = pathInput.replace(/\/+$/, '');
    if (!clean) {
      setPathInput(seg);
    } else if (clean === '/') {
      setPathInput(`/${seg}`);
    } else {
      setPathInput(`${clean}/${seg}`);
    }
  }, [pathInput, level.mode]);

  const handleSubmit = useCallback(() => {
    if (outcome?.solved) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const res = verifyFolderDelivery(level, pathInput, TREE_FOLDERS);
    if (res.ok) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('papkalar-labirinti', level.id, nextAttempts, 3000, {
        unassisted: !usedHints,
        skillId: 'papkalar-labirinti',
      });
      setOutcome({ solved: true, parMet: nextAttempts === 1 });
      setStatusMsg(`Fayl ${level.targetDir} papkasiga yetkazildi!`);
    } else {
      playSound('softError');
      setErrorMsg(res.error ?? 'Yoʻl notoʻgʻri.');
      setStatusMsg(res.error ?? 'Yoʻl notoʻgʻri.');
    }
  }, [outcome, attempts, level, pathInput, usedHints]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setPathInput(prev);
    setErrorMsg('');
  }, [history]);

  const gameProgress = progress.value.games['papkalar-labirinti'] ?? {};
  const folderNames = ['..', 'uy', 'hujjatlar', 'maktab', 'hisobot', 'rasmlar', 'samarqand', 'loyihalar', 'veb', 'kod', 'arxiv', '2026'];

  return (
    <GameShell
      title="Papkalar labirinti"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={attempts}
      parSteps={1}
      stepsUnit="urinish"
      canUndo={history.length > 0}
      onUndo={handleUndo}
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
              navigate(`/oyin/papkalar-labirinti?level=${next.id}`, { replace: true });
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-[#F5A800]">
              Rejim: {level.mode === 'absolute' ? 'Mutlaq yoʻl (/ dan)' : 'Nisbiy yoʻl (.. va nomlar)'}
            </span>
            <span>Fayl: {level.fileName}</span>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-[var(--r-card)] bg-[#082447] p-3">
              <div className="text-xs text-[var(--c-chalk-muted)]">Hozirgi papka</div>
              <div className="ws-mono font-bold text-[#EAF2FF]">{level.startDir}</div>
            </div>
            <div className="rounded-[var(--r-card)] bg-[#082447] p-3">
              <div className="text-xs text-[var(--c-chalk-muted)]">Maqsad papka</div>
              <div className="ws-mono font-bold text-[#19B7A6]">{level.targetDir}</div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="flex flex-wrap gap-2"
          >
            <label htmlFor="folder-path-input" className="sr-only">
              Papka yoʻli
            </label>
            <input
              id="folder-path-input"
              type="text"
              value={pathInput}
              onInput={(e) => {
                setPathInput((e.target as HTMLInputElement).value);
                setErrorMsg('');
              }}
              placeholder={level.mode === 'absolute' ? '/uy/hujjatlar' : '../rasmlar'}
              className="flex-1 min-w-[200px] min-h-[48px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3 ws-mono text-sm font-bold text-[#EAF2FF]"
            />
            <button type="submit" className="ws-key ws-key--glaze text-sm">
              Yetkazish
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {folderNames
              .filter((name) => !(level.mode === 'absolute' && name === '..'))
              .map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => appendSegment(seg)}
                  className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] text-xs font-bold ws-mono text-[#EAF2FF] cursor-pointer"
                >
                  +{seg}
                </button>
              ))}
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm font-bold text-[#F5A800]">
              {errorMsg}
            </p>
          )}
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-2">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Katalog daraxti</h2>
          <ul className="space-y-1 ws-mono text-xs text-[var(--on-surface)]">
            {TREE_FOLDERS.map((folder) => {
              const depth = folder === '/' ? 0 : folder.split('/').filter(Boolean).length;
              const isStart = folder === level.startDir;
              const isTarget = folder === level.targetDir;
              return (
                <li
                  key={folder}
                  style={{ paddingLeft: `${depth * 14}px` }}
                  className={`py-0.5 ${
                    isTarget
                      ? 'font-extrabold text-[var(--ok-ink)]'
                      : isStart
                        ? 'font-extrabold text-[var(--info-ink)]'
                        : ''
                  }`}
                >
                  {folder} {isStart ? '← Siz' : ''} {isTarget ? '· Maqsad' : ''}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </GameShell>
  );
}

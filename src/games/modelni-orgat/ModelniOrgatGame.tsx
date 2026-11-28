import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameResult } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  classifyKnn,
  evaluateKnnModel,
  type ClassLabel,
  type DataPoint,
} from './engine';
import { getKnnLevels } from './levels';

export default function ModelniOrgatGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getKnnLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [activeClass, setActiveClass] = useState<ClassLabel>('B');
  const [added, setAdded] = useState<DataPoint[]>([]);
  const [outcome, setOutcome] = useState<{ solved: boolean; stars: 1 | 2 | 3; xpAwarded: number } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setAdded([]);
    setActiveClass('B');
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const allTrain = [...level.initialPoints, ...added];
  const evalRes = evaluateKnnModel(level, added);

  const placePoint = (x: number, y: number) => {
    if (outcome?.solved) return;
    playSound('tap');
    setAdded((prev) => [...prev, { x, y, label: activeClass }]);
  };

  const handleTest = () => {
    if (evalRes.solved) {
      const stars: 1 | 2 | 3 = added.length <= level.parPoints + 1 ? 3 : added.length <= level.parPoints + 3 ? 2 : 1;
      playSound('star');
      fireGirihConfetti();
      const rec = recordGameResult('modelni-orgat', level.id, stars, added.length, 3600, {
        isDailyChallenge: level.id === 'kunlik',
      });
      setOutcome({ solved: true, stars, xpAwarded: rec.xpAwarded });
      setStatusMsg(`Model ${evalRes.accuracyPct}% aniqlik bilan oʻqitildi!`);
    } else {
      playSound('softError');
      setStatusMsg(`Aniqlik: ${evalRes.accuracyPct}%. Ikkala sinfdan ham muvozanatli namuna qoʻshing.`);
    }
  };

  const gameProgress = progress.value.games['modelni-orgat'] ?? {};

  return (
    <GameShell
      title="Modelni oʻrgat (k-NN)"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={added.length}
      parSteps={level.parPoints}
      stepsUnit="namuna"
      canUndo={added.length > 0}
      onUndo={() => setAdded((p) => p.slice(0, -1))}
      onRestart={() => resetForLevel(levelIdx)}
      hints={level.hints}
      outcome={outcome}
      onReplay={() => resetForLevel(levelIdx)}
      onNextLevel={
        levelIdx < levels.length - 1
          ? () => {
              const next = levels[levelIdx + 1]!;
              setLevelIdx(levelIdx + 1);
              navigate(`/oyin/modelni-orgat?level=${next.id}`, { replace: true });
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
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveClass('A')}
                className={`min-h-[44px] px-3 rounded-[var(--r-card)] border-2 text-xs font-extrabold cursor-pointer ${
                  activeClass === 'A'
                    ? 'bg-[#19B7A6] text-[#06211d] border-[#EAF2FF]'
                    : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.3)]'
                }`}
              >
                + A: {level.labelA}
              </button>
              <button
                type="button"
                onClick={() => setActiveClass('B')}
                className={`min-h-[44px] px-3 rounded-[var(--r-card)] border-2 text-xs font-extrabold cursor-pointer ${
                  activeClass === 'B'
                    ? 'bg-[#F5A800] text-[#0F1E3A] border-[#EAF2FF]'
                    : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.3)]'
                }`}
              >
                + B: {level.labelB}
              </button>
            </div>
            <span className="text-xs text-[var(--c-chalk-muted)]">k = {level.k}</span>
          </div>

          {/* Interactive 10x10 Grid */}
          <div
            className="grid grid-cols-10 gap-1 max-w-[420px] mx-auto"
            role="grid"
            aria-label="2D namuna tekisligi"
          >
            {Array.from({ length: 10 }, (_, rowIdx) => {
              const y = 10 - rowIdx; // y=10 at top, 1 at bottom
              return Array.from({ length: 10 }, (_, colIdx) => {
                const x = colIdx + 1;
                const pred = classifyKnn(x, y, allTrain, level.k);
                const trainPt = allTrain.find((p) => p.x === x && p.y === y);
                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    onClick={() => placePoint(x, y)}
                    aria-label={`Katak (${x}, ${y}), model bashorati ${pred}`}
                    className={`aspect-square min-h-[30px] rounded text-xs font-extrabold cursor-pointer border ${
                      trainPt
                        ? trainPt.label === 'A'
                          ? 'bg-[#19B7A6] text-[#06211d] border-[#EAF2FF]'
                          : 'bg-[#F5A800] text-[#0F1E3A] border-[#EAF2FF]'
                        : pred === 'A'
                          ? 'bg-[#0e4e5c] text-[#EAF2FF] border-[rgba(234,242,255,0.18)]'
                          : 'bg-[#3d3720] text-[#EAF2FF] border-[rgba(234,242,255,0.18)]'
                    }`}
                  >
                    {trainPt ? trainPt.label : ''}
                  </button>
                );
              });
            })}
          </div>
          <p className="text-xs text-center text-[var(--c-chalk-muted)]">
            X: {level.xLabel} (1..10) · Y: {level.yLabel} (1..10)
          </p>
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Model bahosi</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">{level.biasNote}</p>

          <dl className="grid grid-cols-2 gap-2 text-xs ws-tabular">
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] p-3">
              <dt className="text-[var(--on-surface-muted)]">Aniqlik</dt>
              <dd className="text-lg font-extrabold text-[var(--on-surface)]">
                {evalRes.accuracyPct}% ({evalRes.correct}/{evalRes.total})
              </dd>
            </div>
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] p-3">
              <dt className="text-[var(--on-surface-muted)]">Muvozanat</dt>
              <dd className="text-lg font-extrabold text-[var(--on-surface)]">
                A:{evalRes.countA} / B:{evalRes.countB}
              </dd>
            </div>
          </dl>

          <button type="button" onClick={handleTest} className="ws-key ws-key--glaze w-full text-sm">
            Modelni sinash
          </button>
        </section>
      </div>
    </GameShell>
  );
}

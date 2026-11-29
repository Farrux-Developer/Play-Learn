import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { isEdgeActive, verifyPacketMission } from './engine';
import { getPacketLevels } from './levels';

export default function PaketYoliGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getPacketLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [chosenIp, setChosenIp] = useState('');
  const [route, setRoute] = useState<string[]>(['C']);
  const [errorMsg, setErrorMsg] = useState('');
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setChosenIp('');
    setRoute(['C']);
    setErrorMsg('');
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const pickNode = useCallback((nodeId: string) => {
    if (outcome?.solved) return;
    const tail = route[route.length - 1]!;
    if (nodeId === tail) return;
    if (!isEdgeActive(level.edges, tail, nodeId)) {
      playSound('softError');
      setErrorMsg(`${tail} dan ${nodeId} ga faol liniya yoʻq!`);
      return;
    }
    playSound('tap');
    const nextRoute = [...route, nodeId];
    setRoute(nextRoute);
    setErrorMsg('');

    if (nodeId === level.goalNode) {
      const check = verifyPacketMission(level, chosenIp, nextRoute);
      if (check.ok) {
        playSound('chime');
        fireGirihConfetti();
        recordGameSolve('paket-yoli', level.id, nextRoute.length - 1, 3400, {
          unassisted: !usedHints,
          skillId: 'paket-yoli',
        });
        setOutcome({ solved: true, parMet: check.parMet });
        setStatusMsg('Paket serverga yetib bordi!');
      } else {
        playSound('softError');
        setErrorMsg(check.error ?? 'DNS manzilini tekshiring.');
      }
    }
  }, [outcome, route, level, chosenIp, usedHints]);

  const handleUndo = useCallback(() => {
    if (route.length <= 1) return;
    setRoute((r) => r.slice(0, -1));
    setErrorMsg('');
  }, [route.length]);

  const tail = route[route.length - 1]!;
  const gameProgress = progress.value.games['paket-yoli'] ?? {};

  return (
    <GameShell
      title="Paket yoʻli"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={Math.max(0, route.length - 1)}
      parSteps={level.parHops}
      stepsUnit="sakrash"
      canUndo={route.length > 1}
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
              navigate(`/oyin/paket-yoli?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-4 sm:p-5 space-y-4">
          <svg viewBox="0 0 530 300" className="w-full rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.28)]" role="img" aria-label="Marshrutizatorlar xaritasi">
            {level.edges.map((edge, idx) => {
              const n1 = level.nodes.find((n) => n.id === edge.from)!;
              const n2 = level.nodes.find((n) => n.id === edge.to)!;
              const traversed = route.some((id, rIdx) => {
                if (rIdx === 0) return false;
                const prev = route[rIdx - 1]!;
                return (prev === edge.from && id === edge.to) || (prev === edge.to && id === edge.from);
              });
              return (
                <line
                  key={idx}
                  x1={n1.x}
                  y1={n1.y}
                  x2={n2.x}
                  y2={n2.y}
                  stroke={edge.broken ? '#E4572E' : traversed ? '#19B7A6' : 'rgba(234,242,255,0.45)'}
                  stroke-width={traversed ? '5' : '3'}
                  stroke-dasharray={edge.broken ? '8 6' : undefined}
                />
              );
            })}

            {level.nodes.map((node) => {
              const current = node.id === tail;
              const visited = route.includes(node.id);
              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="24"
                    fill={current ? '#F5A800' : visited ? '#19B7A6' : '#0B3566'}
                    stroke="#EAF2FF"
                    stroke-width="2.5"
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    text-anchor="middle"
                    font-size="14"
                    font-weight="800"
                    fill={current || visited ? '#0F1E3A' : '#EAF2FF'}
                  >
                    {node.id}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex flex-wrap gap-2">
            {level.nodes.map((node) => {
              const reachable = isEdgeActive(level.edges, tail, node.id);
              return (
                <button
                  key={node.id}
                  type="button"
                  disabled={!reachable}
                  onClick={() => pickNode(node.id)}
                  className={`min-h-[48px] px-3.5 rounded-[var(--r-card)] border-2 font-bold text-xs cursor-pointer ${
                    reachable
                      ? 'bg-[#19B7A6] text-[#06211d] border-[#EAF2FF]'
                      : 'bg-[#082447] text-[rgba(234,242,255,0.45)] border-[rgba(234,242,255,0.2)]'
                  }`}
                >
                  {node.id} ({node.label})
                </button>
              );
            })}
          </div>

          {errorMsg && <p role="alert" className="text-sm font-bold text-[#F5A800]">{errorMsg}</p>}
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">1-qadam: DNS soʻrovi</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Manzil: <strong className="ws-mono text-[var(--on-surface)]">{level.domain}</strong>
          </p>
          <div className="space-y-2">
            {level.dnsRecords.map((rec) => {
              const active = chosenIp === rec.ip;
              return (
                <button
                  key={rec.domain}
                  type="button"
                  onClick={() => {
                    playSound('tap');
                    setChosenIp(rec.ip);
                    setErrorMsg('');
                  }}
                  aria-pressed={active}
                  className={`w-full min-h-[48px] px-3 py-2 rounded-[var(--r-card)] border-2 flex items-center justify-between text-xs font-bold cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--on-accent)] border-[var(--accent-depth)]'
                      : 'bg-[var(--surface)] text-[var(--on-surface)] border-[var(--line-strong)]'
                  }`}
                >
                  <span>{rec.domain}</span>
                  <span className="ws-mono">{rec.ip}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--on-surface-muted)]">
            Marshrut: <span className="ws-mono font-bold">{route.join(' → ')}</span>
          </p>
        </section>
      </div>
    </GameShell>
  );
}

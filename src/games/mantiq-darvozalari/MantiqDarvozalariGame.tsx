import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import {
  evaluateCircuitSignals,
  verifyLogicLevel,
  type GateKind,
  type LogicEvalResult,
} from './engine';
import { getLogicLevels } from './levels';

const GATE_LABELS: Record<GateKind, string> = {
  VA: 'VA (AND)',
  YOKI: 'YOKI (OR)',
  EMAS: 'EMAS (NOT)',
  BUF: 'OʻTKAZ (BUF)',
};

export default function MantiqDarvozalariGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getLogicLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const makeInitialKinds = useCallback((lvlIdx: number): Record<string, GateKind> => {
    const target = levels[lvlIdx]!;
    const out: Record<string, GateKind> = {};
    for (const g of target.gates) {
      // Pick non-matching default when possible so learner actively selects
      out[g.id] = g.allowedKinds.find((k) => k !== target.referenceKinds[g.id]) ?? g.allowedKinds[0]!;
    }
    return out;
  }, [levels]);

  const [kinds, setKinds] = useState<Record<string, GateKind>>(() => makeInitialKinds(startIdx));
  const [history, setHistory] = useState<Array<Record<string, GateKind>>>([]);
  const [moves, setMoves] = useState(0);
  const [testInputs, setTestInputs] = useState<Record<string, boolean>>({ A: true, B: false, C: false });
  const [evalRes, setEvalRes] = useState<LogicEvalResult | null>(null);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    setKinds(makeInitialKinds(idx));
    setHistory([]);
    setMoves(0);
    setTestInputs({ A: true, B: false, C: false });
    setEvalRes(null);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${levels[idx]!.title} topshirigʻi tayyor.`);
  }, [levels, makeInitialKinds]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const setGateKind = useCallback((gateId: string, kind: GateKind) => {
    if (kinds[gateId] === kind) return;
    playSound('tap');
    setHistory((h) => [...h.slice(-20), kinds]);
    setKinds((prev) => ({ ...prev, [gateId]: kind }));
    setMoves((m) => m + 1);
    setEvalRes(null);
    setOutcome(null);
  }, [kinds]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setKinds(prev);
    setEvalRes(null);
  }, [history]);

  const handleVerify = useCallback(() => {
    const res = verifyLogicLevel(level, kinds, Math.max(1, moves));
    setEvalRes(res);
    if (res.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('mantiq-darvozalari', level.id, Math.max(1, moves), 3500, {
        unassisted: !usedHints,
        skillId: 'mantiq-darvozalari',
      });
      setOutcome({ solved: true, parMet: res.parMet });
      setStatusMsg(`Barcha ${res.totalCount} ta holat toʻgʻri!`);
    } else {
      playSound('softError');
      setStatusMsg(`${res.totalCount} holatdan ${res.passedCount} tasi toʻgʻri chiqdi.`);
    }
  }, [level, kinds, moves, usedHints]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')) return;
      const k = e.key.toLowerCase();
      if (k === '1' && level.inputs[0]) {
        setTestInputs((p) => ({ ...p, [level.inputs[0]!]: !p[level.inputs[0]!] }));
      } else if (k === '2' && level.inputs[1]) {
        setTestInputs((p) => ({ ...p, [level.inputs[1]!]: !p[level.inputs[1]!] }));
      } else if (k === '3' && level.inputs[2]) {
        setTestInputs((p) => ({ ...p, [level.inputs[2]!]: !p[level.inputs[2]!] }));
      } else if (k === 'z') {
        handleUndo();
      } else if (k === 'r') {
        resetForLevel(levelIdx);
      } else if ((k === ' ' || k === 'enter') && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        handleVerify();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [level.inputs, handleUndo, resetForLevel, levelIdx, handleVerify]);

  const liveSignals = evaluateCircuitSignals(level, kinds, testInputs);
  const targetLive = level.targetFn(testInputs);
  const gameProgress = progress.value.games['mantiq-darvozalari'] ?? {};

  return (
    <GameShell
      title="Mantiq darvozalari"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={moves}
      parSteps={level.parMoves}
      stepsUnit="harakat"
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
              navigate(`/oyin/mantiq-darvozalari?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr] items-start">
        {/* Interactive Circuit Bench */}
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Jonli sxema stendi</h2>
            <span className="text-xs text-[var(--c-chalk-muted)]">Kalitlar: 1, 2, 3</span>
          </div>

          {/* Input switches */}
          <div className="flex flex-wrap gap-3">
            {level.inputs.map((inpName, i) => {
              const on = Boolean(testInputs[inpName]);
              return (
                <button
                  key={inpName}
                  type="button"
                  onClick={() => {
                    playSound('tap');
                    setTestInputs((p) => ({ ...p, [inpName]: !p[inpName] }));
                  }}
                  aria-pressed={on}
                  className={`min-h-[48px] px-4 rounded-[var(--r-card)] border-2 font-extrabold text-sm ws-tabular cursor-pointer ${
                    on
                      ? 'bg-[var(--c-glaze)] text-[#06211d] border-[#EAF2FF]'
                      : 'bg-[#0B3566] text-[#EAF2FF] border-[rgba(234,242,255,0.35)]'
                  }`}
                >
                  [{i + 1}] {inpName} = {on ? '1 (ROST)' : '0 (YOLGʻON)'}
                </button>
              );
            })}
          </div>

          {/* Gate slots */}
          <div className="space-y-3">
            {level.gates.map((gate) => {
              const chosen = kinds[gate.id] ?? gate.allowedKinds[0]!;
              const outVal = Boolean(liveSignals[gate.id]);
              return (
                <div
                  key={gate.id}
                  className="rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.28)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[var(--c-chalk-muted)]">
                    <span>
                      {gate.label}: {gate.in1}
                      {gate.in2 ? ` + ${gate.in2}` : ''} → {gate.id}
                    </span>
                    <span className={outVal ? 'text-[#19B7A6]' : 'text-[#EAF2FF]'}>
                      Chiqish: {outVal ? '1' : '0'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {gate.allowedKinds.map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setGateKind(gate.id, kind)}
                        aria-pressed={chosen === kind}
                        className={`min-h-[48px] px-3.5 rounded-lg border-2 font-bold text-xs cursor-pointer ${
                          chosen === kind
                            ? 'bg-[var(--c-saffron)] text-[#0F1E3A] border-[#EAF2FF]'
                            : 'bg-[#082447] text-[#EAF2FF] border-[rgba(234,242,255,0.28)]'
                        }`}
                      >
                        {GATE_LABELS[kind]}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live lamp comparison */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--r-card)] bg-[#082447] border border-[rgba(234,242,255,0.25)] p-3.5">
            {level.outputIds.map((outId, i) => {
              const actual = Boolean(liveSignals[outId]);
              const expected = Boolean(targetLive[i]);
              const match = actual === expected;
              return (
                <div key={outId} className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full border-2 ${
                      actual
                        ? 'bg-[#19B7A6] border-[#EAF2FF]'
                        : 'bg-[#0B3566] border-[rgba(234,242,255,0.4)]'
                    }`}
                  />
                  <div className="text-xs">
                    <div className="font-bold">
                      {level.outputLabels[i]}: {actual ? 'YOQIQ (1)' : 'OʻCHIQ (0)'}
                    </div>
                    <div className={match ? 'text-[#19B7A6]' : 'text-[#F5A800]'}>
                      Kutilgan: {expected ? '1' : '0'}
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleVerify}
              className="ws-key ws-key--glaze text-sm"
            >
              Sxemani tekshir
            </button>
          </div>
        </section>

        {/* Truth Table Panel */}
        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 shadow-[var(--sh-2)] space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Haqiqat jadvali</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Barcha {1 << level.inputs.length} ta kirish holati nishon qiymatlarga mos kelishi kerak.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse ws-tabular">
              <thead>
                <tr className="border-b-2 border-[var(--line-strong)] text-xs text-[var(--on-surface-muted)]">
                  {level.inputs.map((inp) => (
                    <th key={inp} className="py-2 pr-3">{inp}</th>
                  ))}
                  <th className="py-2 pr-3">Kutilgan</th>
                  <th className="py-2">Sizniki</th>
                </tr>
              </thead>
              <tbody>
                {(evalRes?.rows ?? verifyLogicLevel(level, kinds, moves).rows).map((row, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-[var(--line)] ${
                      row.ok ? 'text-[var(--on-surface)]' : 'text-[var(--warn-ink)] font-bold'
                    }`}
                  >
                    {level.inputs.map((inp) => (
                      <td key={inp} className="py-1.5 pr-3">{row.inputs[inp] ? 1 : 0}</td>
                    ))}
                    <td className="py-1.5 pr-3">{row.expected.map((v) => (v ? 1 : 0)).join(', ')}</td>
                    <td className="py-1.5">
                      {row.actual.map((v) => (v ? 1 : 0)).join(', ')} {row.ok ? '✓' : '×'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </GameShell>
  );
}

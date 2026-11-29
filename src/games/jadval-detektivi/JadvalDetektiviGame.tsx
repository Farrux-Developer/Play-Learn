import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { ACADEMY_TABLE, runSqlQuery, verifySqlLevel } from './engine';
import { getSqlLevels } from './levels';

export default function JadvalDetektiviGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getSqlLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [sql, setSql] = useState(level.starterSql);
  const [runs, setRuns] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setSql(target.starterSql);
    setRuns(0);
    setUsedHints(false);
    setErrorMsg('');
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const liveExec = runSqlQuery(sql);

  const handleExecute = () => {
    const nextRuns = runs + 1;
    setRuns(nextRuns);
    const check = verifySqlLevel(level, sql);
    if (!check.res.ok) {
      playSound('softError');
      setErrorMsg(check.res.error ?? 'SQL xatosi.');
      return;
    }
    if (check.solved) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('jadval-detektivi', level.id, nextRuns, 3400, {
        unassisted: !usedHints,
        skillId: 'jadval-detektivi',
      });
      setOutcome({ solved: true, parMet: nextRuns <= level.parQueries + 1 });
      setErrorMsg('');
      setStatusMsg('Soʻrov aniq natijani qaytardi!');
    } else {
      playSound('softError');
      setErrorMsg(`Natija mos kelmadi: ${check.res.rows.length} ta qator chiqdi, lekin kutilgan tarkib boshqacha.`);
    }
  };

  const gameProgress = progress.value.games['jadval-detektivi'] ?? {};

  return (
    <GameShell
      title="SQL tergovchi"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={runs}
      parSteps={level.parQueries}
      stepsUnit="soʻrov"
      canUndo={false}
      onUndo={() => {}}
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
              navigate(`/oyin/jadval-detektivi?level=${next.id}`, { replace: true });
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

      <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-5 space-y-4">
        <p className="text-base font-bold text-[#F5A800]">{level.prompt}</p>

        <div className="flex flex-wrap gap-2">
          {[
            "WHERE shahar = 'Samarqand'",
            'WHERE mashq_soni >= 90',
            "WHERE yonalish = 'Dasturlash'",
            'AND mashq_soni > 90',
            'ORDER BY mashq_soni DESC',
            'ORDER BY yosh ASC',
          ].map((frag) => (
            <button
              key={frag}
              type="button"
              onClick={() => {
                playSound('tap');
                setSql((prev) => `${prev.trim()} ${frag}`);
              }}
              className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] ws-mono text-xs font-bold text-[#EAF2FF] cursor-pointer"
            >
              + {frag}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleExecute();
          }}
          className="flex flex-wrap gap-2"
        >
          <label htmlFor="sql-query-input" className="sr-only">
            SQL soʻrov
          </label>
          <input
            id="sql-query-input"
            type="text"
            value={sql}
            onInput={(e) => setSql((e.target as HTMLInputElement).value)}
            className="flex-1 min-w-[240px] min-h-[48px] rounded-[var(--r-card)] bg-[#082447] border-2 border-[rgba(234,242,255,0.4)] px-3 ws-mono text-sm font-bold text-[#EAF2FF]"
          />
          <button type="submit" className="ws-key ws-key--glaze text-sm">
            Soʻrovni bajar
          </button>
        </form>

        {errorMsg && <p role="alert" className="text-sm font-bold text-[#F5A800]">{errorMsg}</p>}
      </section>

      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">
            Jadval natijasi ({liveExec.ok ? liveExec.rows.length : 0}/{ACADEMY_TABLE.length} qator)
          </h2>
        </div>
        <table className="w-full text-sm text-left border-collapse ws-tabular">
          <thead>
            <tr className="border-b-2 border-[var(--line-strong)] text-xs text-[var(--on-surface-muted)]">
              <th className="py-2 pr-3">Ism</th>
              <th className="py-2 pr-3">Shahar</th>
              <th className="py-2 pr-3">Yoʻnalish</th>
              <th className="py-2 pr-3">Mashq soni</th>
              <th className="py-2">Yosh</th>
            </tr>
          </thead>
          <tbody>
            {(liveExec.ok ? liveExec.rows : ACADEMY_TABLE).map((r) => (
              <tr key={r.id} className="border-b border-[var(--line)]">
                <td className="py-2 pr-3 font-bold">{r.ism}</td>
                <td className="py-2 pr-3">{r.shahar}</td>
                <td className="py-2 pr-3">{r.yonalish}</td>
                <td className="py-2 pr-3 font-bold">{r.mashq_soni}</td>
                <td className="py-2">{r.yosh}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </GameShell>
  );
}

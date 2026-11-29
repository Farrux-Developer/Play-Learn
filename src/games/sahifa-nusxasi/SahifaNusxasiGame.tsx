import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { getIsoDate, progress, recordGameSolve } from '@/engine/store';
import { GameShell } from '../GameShell';
import { buildSafeSrcDoc, evaluateWebPageLevel } from './engine';
import { getWebLevels } from './levels';

export default function SahifaNusxasiGame({ initialLevelId }: { initialLevelId?: string }): JSX.Element {
  const levels = useMemo(() => getWebLevels(getIsoDate()), []);
  const startIdx = useMemo(() => {
    if (!initialLevelId) return 0;
    const found = levels.findIndex((l) => l.id === initialLevelId);
    return found >= 0 ? found : 0;
  }, [levels, initialLevelId]);

  const [levelIdx, setLevelIdx] = useState(startIdx);
  const level = levels[levelIdx]!;

  const [html, setHtml] = useState(level.starterHtml);
  const [css, setCss] = useState(level.starterCss);
  const [edits, setEdits] = useState(0);
  const [usedHints, setUsedHints] = useState(false);
  const [outcome, setOutcome] = useState<{ solved: boolean; parMet?: boolean } | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const resetForLevel = useCallback((idx: number) => {
    const target = levels[idx]!;
    setHtml(target.starterHtml);
    setCss(target.starterCss);
    setEdits(0);
    setUsedHints(false);
    setOutcome(null);
    setStatusMsg(`${target.title} ochildi.`);
  }, [levels]);

  useEffect(() => {
    resetForLevel(levelIdx);
  }, [levelIdx, resetForLevel]);

  const evalRes = evaluateWebPageLevel(level, html, css);

  const handleCheck = () => {
    if (evalRes.passed) {
      playSound('chime');
      fireGirihConfetti();
      recordGameSolve('sahifa-nusxasi', level.id, Math.max(1, edits), 3600, {
        unassisted: !usedHints,
        skillId: 'sahifa-nusxasi',
      });
      setOutcome({ solved: true, parMet: edits <= level.parEdits });
      setStatusMsg('Sahifa barcha talablarga mos!');
    } else {
      playSound('softError');
      setStatusMsg('Baʼzi DOM/CSS talablari hali bajarilmadi.');
    }
  };

  const gameProgress = progress.value.games['sahifa-nusxasi'] ?? {};

  return (
    <GameShell
      title="CSS bogʻi va sahifa"
      levelTitle={level.title}
      levelOrder={level.order}
      totalLevels={levels.length}
      tier={level.tier}
      stepsUsed={edits}
      parSteps={level.parEdits}
      stepsUnit="tuzatish"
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
              navigate(`/oyin/sahifa-nusxasi?level=${next.id}`, { replace: true });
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

      <div className="grid gap-4 lg:grid-cols-2 items-start">
        <section className="rounded-[var(--r-panel)] bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border-2 border-[var(--line-strong)] p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {level.presetSnippets.map((sn) => (
              <button
                key={sn.label}
                type="button"
                onClick={() => {
                  playSound('tap');
                  if (sn.htmlPatch) setHtml(sn.htmlPatch);
                  if (sn.cssPatch) setCss(sn.cssPatch);
                  setEdits((e) => e + 1);
                }}
                className="min-h-[44px] px-3 rounded-[var(--r-card)] bg-[#0B3566] border border-[rgba(234,242,255,0.35)] text-xs font-bold text-[#EAF2FF] cursor-pointer"
              >
                {sn.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="html-code" className="block text-xs font-bold text-[var(--c-chalk-muted)] mb-1">
              HTML
            </label>
            <textarea
              id="html-code"
              rows={5}
              spellcheck={false}
              value={html}
              onInput={(e) => {
                setHtml((e.target as HTMLTextAreaElement).value);
                setEdits((ed) => ed + 1);
              }}
              className="w-full rounded-[var(--r-card)] bg-[#082447] text-[#EAF2FF] border border-[rgba(234,242,255,0.35)] p-2.5 ws-mono text-sm"
            />
          </div>

          <div>
            <label htmlFor="css-code" className="block text-xs font-bold text-[var(--c-chalk-muted)] mb-1">
              CSS
            </label>
            <textarea
              id="css-code"
              rows={5}
              spellcheck={false}
              value={css}
              onInput={(e) => {
                setCss((e.target as HTMLTextAreaElement).value);
                setEdits((ed) => ed + 1);
              }}
              className="w-full rounded-[var(--r-card)] bg-[#082447] text-[#EAF2FF] border border-[rgba(234,242,255,0.35)] p-2.5 ws-mono text-sm"
            />
          </div>

          <button type="button" onClick={handleCheck} className="ws-key ws-key--glaze w-full text-sm">
            Natijani tekshirish
          </button>
        </section>

        <section className="space-y-4">
          <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 space-y-2">
            <h2 className="text-sm font-extrabold text-[var(--on-surface)]">Jonli koʻrinish (Xavfsiz sandbox)</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-bold text-[var(--on-surface-muted)] mb-1">Sizning sahifangiz:</p>
                <iframe
                  title="Foydalanuvchi sahifasi"
                  sandbox=""
                  srcDoc={buildSafeSrcDoc(html, css)}
                  className="w-full h-40 rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)]"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--on-surface-muted)] mb-1">Namuna:</p>
                <iframe
                  title="Namuna sahifa"
                  sandbox=""
                  srcDoc={buildSafeSrcDoc(level.referenceHtml, level.referenceCss)}
                  className="w-full h-40 rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-[var(--on-surface)]">Talablar</h3>
            <ul className="space-y-1.5 text-sm font-bold">
              {evalRes.results.map((r) => (
                <li key={r.label} className={r.ok ? 'text-[var(--ok-ink)]' : 'text-[var(--on-surface-muted)]'}>
                  {r.ok ? '✓ ' : '○ '}
                  {r.label}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </GameShell>
  );
}

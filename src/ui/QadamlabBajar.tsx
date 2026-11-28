import { useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { formatAlgoValue, traceAlgo } from '@/engine/algo';
import { playSound } from '@/engine/sound';
import { recordStepperStep } from '@/engine/store';
import { UZ } from '@/i18n/uz';
import { PlayIcon, ResetIcon, StepBackIcon, StepForwardIcon } from './icons';

interface QadamlabBajarProps {
  initialCode: string;
  editable?: boolean;
  compact?: boolean;
  onTraceRun?: (output: string[]) => void;
}

export function QadamlabBajar({
  initialCode,
  editable = true,
  compact = false,
  onTraceRun,
}: QadamlabBajarProps): JSX.Element {
  const [code, setCode] = useState(initialCode);
  const [stepIdx, setStepIdx] = useState(0); // 0 = before step 1
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setCode(initialCode);
    setStepIdx(0);
    setPlaying(false);
  }, [initialCode]);

  const trace = useMemo(() => traceAlgo(code), [code]);
  const lines = useMemo(() => code.split('\n'), [code]);

  const currentFrame = stepIdx > 0 ? trace.frames[Math.min(stepIdx - 1, trace.frames.length - 1)] : undefined;
  const activeLine = currentFrame?.line ?? -1;

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= trace.frames.length) {
      setPlaying(false);
      onTraceRun?.(trace.output);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => {
        const next = Math.min(trace.frames.length, prev + 1);
        if (next > prev) recordStepperStep();
        return next;
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, trace.frames.length, trace.output, onTraceRun]);

  const handleStep = () => {
    setPlaying(false);
    if (stepIdx < trace.frames.length) {
      playSound('tap');
      const next = stepIdx + 1;
      setStepIdx(next);
      recordStepperStep();
      if (next === trace.frames.length) {
        onTraceRun?.(trace.output);
      }
    }
  };

  const handleBack = () => {
    setPlaying(false);
    if (stepIdx > 0) {
      playSound('tap');
      setStepIdx(stepIdx - 1);
    }
  };

  const handleRunToggle = () => {
    if (!trace.ok || trace.frames.length === 0) return;
    if (stepIdx >= trace.frames.length) {
      setStepIdx(0);
    }
    playSound('tap');
    setPlaying((p) => !p);
  };

  const handleReset = () => {
    playSound('tap');
    setPlaying(false);
    setStepIdx(0);
  };

  const varsEntries = Object.entries(currentFrame?.vars ?? {});
  const outLines = currentFrame?.output ?? [];

  return (
    <section
      aria-label={UZ.stepper.title}
      className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-2)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-[var(--on-surface)]">{UZ.stepper.title}</h3>
          <span className="text-xs font-semibold text-[var(--on-surface-muted)] ws-tabular">
            {stepIdx}/{trace.frames.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBack}
            disabled={stepIdx === 0}
            className="ws-key min-h-[48px] px-3 py-2 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <StepBackIcon size={16} />
            <span>{UZ.stepper.backBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleStep}
            disabled={stepIdx >= trace.frames.length || !trace.ok}
            className="ws-key min-h-[48px] px-3 py-2 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <StepForwardIcon size={16} />
            <span>{UZ.stepper.stepBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleRunToggle}
            disabled={!trace.ok || trace.frames.length === 0}
            className="ws-key ws-key--primary min-h-[48px] px-3 py-2 text-sm"
          >
            <PlayIcon size={16} />
            <span>{playing ? UZ.stepper.pauseBtn : UZ.stepper.runBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="ws-key min-h-[48px] px-3 py-2 text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            <ResetIcon size={16} />
            <span>{UZ.stepper.resetBtn}</span>
          </button>
        </div>
      </div>

      <div className={`grid gap-3 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-[1.2fr_1fr]'}`}>
        {/* Code lines with active highlight + optional editor */}
        <div className="rounded-[var(--r-card)] bg-[var(--c-blueprint)] text-[var(--c-chalk)] border border-[var(--c-blueprint-deep)] overflow-hidden">
          <div className="p-3 space-y-1 ws-mono text-sm">
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isActive = lineNum === activeLine;
              return (
                <div
                  key={lineNum}
                  className={`flex items-center gap-3 px-2 py-1 rounded transition-colors ${
                    isActive
                      ? 'bg-[var(--c-saffron)] text-[var(--c-ink)] font-bold'
                      : 'text-[var(--c-chalk)]'
                  }`}
                >
                  <span className="w-5 text-right opacity-65 select-none">{lineNum}</span>
                  <span className="whitespace-pre-wrap break-all">{lineText || ' '}</span>
                </div>
              );
            })}
          </div>

          {editable && (
            <div className="border-t border-[var(--c-blueprint-raised)] p-2.5 bg-[var(--c-blueprint-deep)]">
              <label className="block text-xs text-[var(--c-chalk-muted)] mb-1" htmlFor="algo-stepper-input">
                Kodni oʻzgartirib sinab koʻring:
              </label>
              <textarea
                id="algo-stepper-input"
                value={code}
                rows={Math.min(7, Math.max(3, lines.length))}
                onInput={(e) => {
                  setCode((e.target as HTMLTextAreaElement).value);
                  setStepIdx(0);
                  setPlaying(false);
                }}
                spellcheck={false}
                className="w-full rounded-lg bg-[var(--c-blueprint)] text-[var(--c-chalk)] border border-[var(--c-chalk-muted)]/30 p-2 ws-mono text-sm"
              />
            </div>
          )}
        </div>

        {/* Memory boxes + output */}
        <div className="space-y-3">
          {!trace.ok && trace.error && (
            <div
              role="alert"
              className="rounded-[var(--r-card)] border-2 border-[var(--warn)] bg-[var(--surface)] p-3 text-sm font-semibold text-[var(--warn-ink)]"
            >
              {trace.error}
            </div>
          )}

          <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-muted)] mb-2">
              {UZ.stepper.varsTitle}
            </p>
            {varsEntries.length === 0 ? (
              <p className="text-sm text-[var(--on-surface-muted)]">{UZ.stepper.emptyVars}</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {varsEntries.map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-lg bg-[var(--surface-raised)] border border-[var(--line-strong)] px-3 py-2"
                  >
                    <div className="text-xs text-[var(--on-surface-muted)] ws-mono">{k}</div>
                    <div className="text-base font-bold text-[var(--on-surface)] ws-mono break-all">
                      {formatAlgoValue(v)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-muted)] mb-1.5">
              {UZ.stepper.outTitle}
            </p>
            {outLines.length === 0 ? (
              <p className="text-sm text-[var(--on-surface-muted)]">{UZ.stepper.emptyOut}</p>
            ) : (
              <ul className="space-y-1 ws-mono text-sm font-semibold text-[var(--ok-ink)]">
                {outLines.map((line, i) => (
                  <li key={i}>&gt; {line}</li>
                ))}
              </ul>
            )}
            {stepIdx > 0 && stepIdx >= trace.frames.length && (
              <p className="text-xs font-semibold text-[var(--info-ink)] mt-2">{UZ.stepper.halted}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

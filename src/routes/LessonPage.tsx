import { useEffect, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { getLessonsForTrack, loadLessonById, TRACK_BY_ID } from '@/content';
import { evaluateLessonCode, type CodeEvalOutput } from '@/content/lessonEvaluator';
import type { LessonDefinition } from '@/content/types';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { recordLessonResult, recordPredictCorrect, type SkillStatus } from '@/engine/store';
import { currentMessages } from '@/i18n';
import { CodeEditorLazy } from '@/ui/CodeEditorLazy';
import { GlossaryText } from '@/ui/GlossaryText';
import { HtmlSandboxPreview } from '@/ui/HtmlSandboxPreview';
import { QadamlabBajar } from '@/ui/QadamlabBajar';
import { CheckIcon, LightbulbIcon, PlayIcon } from '@/ui/icons';

interface LessonPageProps {
  id: string;
}

function deterministicShuffle(blocks: string[], seedStr: string): string[] {
  const arr = [...blocks];
  if (arr.length <= 1) return arr;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  // Ensure initial order differs from solved order when >1 distinct block exists
  const allEqual = arr.every((val, idx) => val === blocks[idx]);
  if (allEqual && arr.length >= 2) {
    const first = arr[0]!;
    arr[0] = arr[arr.length - 1]!;
    arr[arr.length - 1] = first;
  }
  return arr;
}

export function LessonPage({ id }: LessonPageProps): JSX.Element {
  const m = currentMessages.value;
  const [lesson, setLesson] = useState<LessonDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);

  // Per-lesson assistance tracking (free hints, never deducts points; only tracks unassisted skill credit)
  const [assisted, setAssisted] = useState(false);
  const [savedCode, setSavedCode] = useState<string | undefined>(undefined);

  // Taxmin state
  const [predictOpt, setPredictOpt] = useState<number | null>(null);
  const [predictChecked, setPredictChecked] = useState(false);

  // Tartibla state
  const [orderedBlocks, setOrderedBlocks] = useState<string[]>([]);
  const [blankInput, setBlankInput] = useState('');
  const [parsonsPassed, setParsonsPassed] = useState(false);
  const [parsonsFeedback, setParsonsFeedback] = useState('');

  // Yoz / Xato / Namuna state
  const [codeInput, setCodeInput] = useState('');
  const [evalRes, setEvalRes] = useState<CodeEvalOutput | null>(null);
  const [runningCode, setRunningCode] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);

  // Xulosa (3 self-check questions) state
  const [summaryAnswers, setSummaryAnswers] = useState<[number | null, number | null, number | null]>([
    null,
    null,
    null,
  ]);
  const [summaryChecked, setSummaryChecked] = useState(false);

  // Finished state
  const [finished, setFinished] = useState<{ skillStatus: SkillStatus; unassisted: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLesson(null);
    setStepIdx(0);
    setAssisted(false);
    setSavedCode(undefined);
    setFinished(null);

    void loadLessonById(id).then((loaded) => {
      if (!active) return;
      setLesson(loaded ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id]);

  // Reset per-step interactive state when step changes
  useEffect(() => {
    if (!lesson) return;
    const s = lesson.steps[stepIdx];
    if (!s) return;

    setPredictOpt(null);
    setPredictChecked(false);
    setOrderedBlocks(s.kind === 'tartibla' ? deterministicShuffle(s.blocks, `${lesson.id}:${stepIdx}`) : []);
    setBlankInput('');
    setParsonsPassed(false);
    setParsonsFeedback('');
    setCodeInput(
      s.kind === 'yoz' ? s.starterCode : s.kind === 'xato' ? s.brokenCode : s.kind === 'namuna' ? s.code : ''
    );
    setEvalRes(null);
    setRunningCode(false);
    setFailCount(0);
    setHintsShown(0);
    setSummaryAnswers([null, null, null]);
    setSummaryChecked(false);
  }, [lesson, stepIdx]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6">
        <p className="text-base font-bold text-[var(--on-surface-muted)]">Dars yuklanmoqda…</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">Dars topilmadi</h1>
        <button type="button" onClick={() => navigate('/yol')} className="ws-key ws-key--primary">
          {m.yol.backToMap}
        </button>
      </div>
    );
  }

  const track = TRACK_BY_ID.get(lesson.track);
  const trackLessons = getLessonsForTrack(lesson.track);
  const nextLessonInTrack = trackLessons.find((l) => l.order === lesson.order + 1);
  const stationGameId = track?.gameIds[0] ?? 'robot-labirint';
  const step = lesson.steps[stepIdx]!;
  const progressPct = finished ? 100 : Math.round(((stepIdx + 1) / lesson.steps.length) * 100);

  if (finished) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--ok)] p-6 sm:p-8 shadow-[var(--sh-3)] text-center space-y-4 ws-ok-pop">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--c-glaze)] text-[#06211d] flex items-center justify-center">
            <CheckIcon size={28} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--on-surface)]">
            {m.lesson.masteredTitle}
          </h1>
          <p className="text-base font-bold text-[var(--on-surface)]">{lesson.title}</p>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Koʻnikma ({lesson.skillId}):{' '}
            <strong className="text-[var(--ok-ink)]">{m.skills[finished.skillStatus]}</strong> ·{' '}
            {finished.unassisted ? 'Mustaqil (ishorasiz) bajarildi' : 'Ishoralar bilan bajarildi'}
          </p>
          <p className="text-sm text-[var(--on-surface-muted)]">{m.lesson.masteredSub}</p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/yol/${lesson.track}`)}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
            >
              Bosqichga qaytish
            </button>
            {nextLessonInTrack ? (
              <button
                type="button"
                onClick={() => navigate(`/dars/${nextLessonInTrack.id}`)}
                className="ws-key ws-key--primary text-sm"
              >
                Keyingi dars: {nextLessonInTrack.title} →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/oyin/${stationGameId}`)}
                className="ws-key ws-key--glaze text-sm"
              >
                Amaliy oʻyinda sinash →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleRevealHint = () => {
    if (hintsShown < 3) {
      playSound('tap');
      setHintsShown((h) => h + 1);
      setAssisted(true);
    }
  };

  const handleCheckPredict = () => {
    if (step.kind !== 'taxmin' || predictOpt === null) return;
    setPredictChecked(true);
    if (predictOpt === step.correctIndex) {
      playSound('success');
      recordPredictCorrect();
    } else {
      playSound('softError');
    }
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= orderedBlocks.length) return;
    playSound('tap');
    setOrderedBlocks((prev) => {
      const next = [...prev];
      const temp = next[index]!;
      next[index] = next[target]!;
      next[target] = temp;
      return next;
    });
    setParsonsPassed(false);
    setParsonsFeedback('');
  };

  const handleCheckTartibla = () => {
    if (step.kind !== 'tartibla') return;
    const orderOk = orderedBlocks.every((line, idx) => line === step.blocks[idx]);
    let blankOk = true;
    if (step.fadedLine) {
      const cleaned = blankInput.trim();
      const accepted = [step.fadedLine.answer, ...(step.fadedLine.accepted ?? [])].map((v) =>
        v.trim()
      );
      blankOk = accepted.includes(cleaned);
    }

    if (orderOk && blankOk) {
      playSound('success');
      setParsonsPassed(true);
      setParsonsFeedback(m.lesson.okNotice);
    } else {
      playSound('softError');
      setParsonsPassed(false);
      setParsonsFeedback(
        !orderOk
          ? 'Qatorlar ketma-ketligini yuqoriga va pastga tugmalari bilan qayta tekshiring.'
          : `Boʻsh katakdagi qiymat (${step.fadedLine?.blankLabel}) mos kelmadi.`
      );
    }
  };

  const handleRunNamuna = async () => {
    if (step.kind !== 'namuna') return;
    setRunningCode(true);
    const res = await evaluateLessonCode(step.mode, step.code, {}, undefined, true);
    setEvalRes(res);
    setRunningCode(false);
  };

  const handleRunPractice = async () => {
    if (step.kind !== 'yoz' && step.kind !== 'xato') return;
    setRunningCode(true);
    const res = await evaluateLessonCode(step.mode, codeInput, step.checks, step.sqlTables, true);
    setEvalRes(res);
    setRunningCode(false);
    if (res.passed) {
      playSound('success');
      if (step.kind === 'yoz') setSavedCode(codeInput);
    } else {
      playSound('softError');
      setFailCount((c) => c + 1);
    }
  };

  const handleRevealSolution = () => {
    if (step.kind !== 'yoz' && step.kind !== 'xato') return;
    setAssisted(true);
    setCodeInput(step.referenceSolution);
    setEvalRes(null);
  };

  const handleCheckSummary = () => {
    if (step.kind !== 'xulosa') return;
    setSummaryChecked(true);
    const allRight = step.questions.every((q, idx) => summaryAnswers[idx] === q.correctIndex);
    playSound(allRight ? 'success' : 'softError');
  };

  const allSummaryCorrect =
    step.kind === 'xulosa' &&
    summaryChecked &&
    step.questions.every((q, idx) => summaryAnswers[idx] === q.correctIndex);

  const canAdvance =
    step.kind === 'maqsad' ||
    step.kind === 'hikoya' ||
    step.kind === 'namuna' ||
    (step.kind === 'taxmin' && predictChecked) ||
    (step.kind === 'tartibla' && parsonsPassed) ||
    ((step.kind === 'yoz' || step.kind === 'xato') && Boolean(evalRes?.passed)) ||
    (step.kind === 'xulosa' && allSummaryCorrect);

  const goNextStep = () => {
    playSound('tap');
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx((i) => i + 1);
      return;
    }
    const res = recordLessonResult(lesson.id, {
      unassisted: !assisted,
      skillId: lesson.skillId,
      savedCode,
    });
    playSound('milestone');
    fireGirihConfetti();
    setFinished({ skillStatus: res.skillStatus, unassisted: !assisted });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Distraction-free Top Lesson Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(`/yol/${lesson.track}`)}
          aria-label={m.lesson.exit}
          className="min-w-[48px] min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface-raised)] font-extrabold text-lg text-[var(--on-surface)] cursor-pointer"
        >
          ×
        </button>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--on-surface-muted)]">
            <span className="truncate">
              {track?.city} · {lesson.title}
            </span>
            <span className="ws-tabular shrink-0">
              {m.lesson.stepLabel} {stepIdx + 1}/{lesson.steps.length} ·{' '}
              {m.lesson.stepTypes[step.kind]}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Dars jarayoni"
            className="h-3 rounded-full bg-[var(--surface-inset)] overflow-hidden border border-[var(--line)]"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Step Content */}
      <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-7 shadow-[var(--sh-2)] space-y-5">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--on-surface)]">{step.title}</h1>

        {/* 1. Maqsad */}
        {step.kind === 'maqsad' && (
          <div className="space-y-4">
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 space-y-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
                {m.lesson.goalHeading}
              </h2>
              <GlossaryText text={step.goal} termIds={lesson.terms} />
            </div>
            <div className="rounded-[var(--r-card)] bg-[var(--surface)] border border-[var(--line)] p-4 space-y-1">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--ok-ink)]">
                {m.lesson.whyHeading}
              </h2>
              <p className="text-sm text-[var(--on-surface-muted)]">{step.whyNote}</p>
            </div>
          </div>
        )}

        {/* 2. Hikoya */}
        {step.kind === 'hikoya' && (
          <div className="space-y-4">
            <GlossaryText text={step.narrative} termIds={lesson.terms} />
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 text-sm font-semibold text-[var(--on-surface)]">
              Hayotiy misol: {step.realWorldExample}
            </div>
          </div>
        )}

        {/* 3. Namuna */}
        {step.kind === 'namuna' && (
          <div className="space-y-4">
            <GlossaryText text={step.explanation} termIds={lesson.terms} />

            {step.mode === 'algo' ? (
              <QadamlabBajar initialCode={step.code} editable />
            ) : step.mode === 'html' ? (
              <div className="space-y-3">
                <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-4 ws-mono text-sm overflow-x-auto">
                  {step.code}
                </pre>
                <HtmlSandboxPreview html={step.code} title={step.title} height={220} />
              </div>
            ) : (
              <div className="space-y-3">
                <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-4 ws-mono text-sm overflow-x-auto">
                  {step.code}
                </pre>
                <button
                  type="button"
                  disabled={runningCode}
                  onClick={handleRunNamuna}
                  className="ws-key ws-key--glaze text-sm"
                >
                  <PlayIcon size={16} />
                  <span>{runningCode ? 'Bajarilmoqda…' : m.lesson.runBtn}</span>
                </button>
                {evalRes && evalRes.outputLines.length > 0 && (
                  <pre className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-3 ws-mono text-xs text-[var(--on-surface)] overflow-x-auto">
                    {evalRes.outputLines.join('\n')}
                  </pre>
                )}
              </div>
            )}

            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 text-sm font-bold text-[var(--info-ink)]">
              Asosiy xulosa: {step.takeaway}
            </div>
          </div>
        )}

        {/* 4. Taxmin */}
        {step.kind === 'taxmin' && (
          <div className="space-y-4">
            <p className="text-base font-semibold text-[var(--on-surface)]">{step.question}</p>

            {step.code && (
              <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-4 ws-mono text-sm overflow-x-auto">
                {step.code}
              </pre>
            )}

            <div className="space-y-2.5" role="radiogroup" aria-label={step.question}>
              {step.options.map((opt, idx) => {
                const picked = predictOpt === idx;
                const chosenRight = predictChecked && idx === step.correctIndex;
                const chosenWrong = predictChecked && picked && idx !== step.correctIndex;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    onClick={() => {
                      playSound('tap');
                      setPredictOpt(idx);
                      setPredictChecked(false);
                    }}
                    className={`w-full text-left min-h-[48px] px-4 py-3 rounded-[var(--r-card)] border-2 font-semibold text-sm sm:text-base cursor-pointer ${
                      chosenWrong
                        ? 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)]'
                        : chosenRight
                          ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                          : picked
                            ? 'border-[var(--accent)] bg-[var(--surface-inset)] text-[var(--on-surface)]'
                            : 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--on-surface)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {!predictChecked ? (
              <button
                type="button"
                disabled={predictOpt === null}
                onClick={handleCheckPredict}
                className="ws-key ws-key--primary text-sm"
              >
                {m.lesson.checkBtn}
              </button>
            ) : (
              <div
                role="status"
                className={`rounded-[var(--r-card)] border-2 p-3.5 text-sm font-semibold ${
                  predictOpt === step.correctIndex
                    ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                    : 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)]'
                }`}
              >
                {predictOpt === step.correctIndex ? (
                  <p>
                    {m.lesson.okNotice} {step.revealNote}
                  </p>
                ) : (
                  <p>
                    {step.options[predictOpt ?? 0]?.whyWrong ?? m.lesson.wrongGentle} ({step.revealNote})
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 5. Tartibla (Parsons + optional fadedLine) */}
        {step.kind === 'tartibla' && (
          <div className="space-y-4">
            <p className="text-base font-semibold text-[var(--on-surface)]">{step.prompt}</p>

            <div className="space-y-2" aria-label="Tartiblanadigan qatorlar">
              {orderedBlocks.map((line, idx) => (
                <div
                  key={`${idx}-${line}`}
                  className="flex items-center gap-2 rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] border border-[#2D4D91] px-3 py-2"
                >
                  <span className="ws-mono text-xs text-[#9BB5DC] w-5">{idx + 1}.</span>
                  <code className="flex-1 ws-mono text-sm overflow-x-auto whitespace-pre">{line}</code>
                  <div className="flex gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveBlock(idx, -1)}
                      aria-label={`${idx + 1}-qatorni yuqoriga siljitish`}
                      className="min-w-[36px] min-h-[36px] rounded border border-[#4C76DB] bg-[#142852] text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedBlocks.length - 1}
                      onClick={() => moveBlock(idx, 1)}
                      aria-label={`${idx + 1}-qatorni pastga siljitish`}
                      className="min-w-[36px] min-h-[36px] rounded border border-[#4C76DB] bg-[#142852] text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                    >
                      ↓
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {step.fadedLine && (
              <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 space-y-2">
                <p className="text-xs font-mono text-[var(--on-surface-muted)]">
                  Shablon: {step.fadedLine.template}
                </p>
                <label
                  htmlFor="tartibla-blank"
                  className="block text-sm font-bold text-[var(--on-surface)]"
                >
                  {step.fadedLine.blankLabel}
                </label>
                <input
                  id="tartibla-blank"
                  type="text"
                  value={blankInput}
                  onInput={(e) => {
                    setBlankInput((e.target as HTMLInputElement).value);
                    setParsonsPassed(false);
                  }}
                  placeholder="Boʻsh oʻrin qiymatini yozing…"
                  className="w-full min-h-[44px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3 ws-mono text-sm text-[var(--on-surface)]"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleCheckTartibla} className="ws-key ws-key--primary text-sm">
                {m.lesson.checkBtn}
              </button>
              {hintsShown < step.hints.length && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
                >
                  <LightbulbIcon size={16} />
                  <span>{hintsShown === 0 ? m.lesson.hintBtn : m.lesson.nextHintBtn}</span>
                </button>
              )}
            </div>

            {hintsShown > 0 && (
              <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--info)] p-3.5 space-y-1.5 text-sm">
                {step.hints.slice(0, hintsShown).map((hint, i) => (
                  <p key={i}>
                    <strong>Ishora {i + 1}:</strong> {hint}
                  </p>
                ))}
              </div>
            )}

            {parsonsFeedback && (
              <p
                role="status"
                className={`text-sm font-bold ${
                  parsonsPassed ? 'text-[var(--ok-ink)]' : 'text-[var(--warn-ink)]'
                }`}
              >
                {parsonsFeedback}
              </p>
            )}
          </div>
        )}

        {/* 6 & 7. Yoz / Xato */}
        {(step.kind === 'yoz' || step.kind === 'xato') && (
          <div className="space-y-4">
            <GlossaryText text={step.prompt} termIds={lesson.terms} />

            {step.mode === 'sql' && step.sqlTables && (
              <div className="space-y-2">
                {Object.entries(step.sqlTables).map(([tableName, rows]) => {
                  const cols = rows[0] ? Object.keys(rows[0]) : [];
                  return (
                    <div key={tableName} className="rounded-[var(--r-card)] border border-[var(--line-strong)] overflow-x-auto">
                      <div className="px-3 py-1.5 bg-[var(--surface-inset)] text-xs font-extrabold text-[var(--info-ink)]">
                        Jadval: {tableName}
                      </div>
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[var(--line)] bg-[var(--surface)]">
                            {cols.map((c) => (
                              <th key={c} className="px-3 py-1.5 font-bold">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((r, ri) => (
                            <tr key={ri} className="border-b border-[var(--line)] last:border-0">
                              {cols.map((c) => (
                                <td key={c} className="px-3 py-1.5 ws-mono">
                                  {String(r[c] ?? 'NULL')}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            )}

            <CodeEditorLazy
              id={`editor-${lesson.id}-${stepIdx}`}
              value={codeInput}
              onChange={(next) => {
                setCodeInput(next);
                if (evalRes?.passed) setEvalRes(null);
              }}
              language={step.mode}
              label={`${step.mode.toUpperCase()} muharriri`}
            />

            {step.mode === 'html' && (
              <HtmlSandboxPreview html={codeInput} title={step.title} height={220} />
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={runningCode}
                onClick={handleRunPractice}
                className="ws-key ws-key--primary text-sm"
              >
                <PlayIcon size={16} />
                <span>{runningCode ? 'Tekshirilmoqda…' : m.lesson.checkBtn}</span>
              </button>

              {hintsShown < step.hints.length && (
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
                >
                  <LightbulbIcon size={16} />
                  <span>{hintsShown === 0 ? m.lesson.hintBtn : m.lesson.nextHintBtn}</span>
                </button>
              )}

              {failCount >= 2 && (
                <button
                  type="button"
                  onClick={handleRevealSolution}
                  className="ws-key bg-[var(--surface)] text-[var(--info-ink)] text-sm"
                >
                  {m.lesson.showSolutionBtn}
                </button>
              )}
            </div>

            {hintsShown > 0 && (
              <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--info)] p-3.5 space-y-1.5 text-sm">
                {step.hints.slice(0, hintsShown).map((hint, i) => (
                  <p key={i}>
                    <strong>Ishora {i + 1}:</strong> {hint}
                  </p>
                ))}
              </div>
            )}

            {evalRes && (
              <div
                role="status"
                className={`rounded-[var(--r-card)] border-2 p-4 space-y-2 text-sm ${
                  evalRes.passed
                    ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                    : 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)]'
                }`}
              >
                {evalRes.errorTitle && (
                  <p className="font-extrabold">
                    {evalRes.errorTitle}
                    {evalRes.errorLine ? ` (${evalRes.errorLine}-qator)` : ''}
                  </p>
                )}
                <p className="font-semibold">{evalRes.feedbackUz}</p>
                {evalRes.errorFix && (
                  <pre className="rounded bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-2.5 ws-mono text-xs overflow-x-auto">
                    Namuna: {evalRes.errorFix}
                  </pre>
                )}
                {evalRes.outputLines.length > 0 && (
                  <pre className="rounded bg-[var(--surface)] border border-[var(--line)] p-2.5 ws-mono text-xs text-[var(--on-surface)] overflow-x-auto">
                    {evalRes.outputLines.join('\n')}
                  </pre>
                )}
                {evalRes.sqlColumns && evalRes.sqlRows && evalRes.sqlRows.length > 0 && (
                  <div className="overflow-x-auto rounded border border-[var(--line)] bg-[var(--surface)]">
                    <table className="w-full text-xs text-left text-[var(--on-surface)]">
                      <thead>
                        <tr className="border-b border-[var(--line)]">
                          {evalRes.sqlColumns.map((c) => (
                            <th key={c} className="px-2.5 py-1.5 font-bold">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {evalRes.sqlRows.map((row, ri) => (
                          <tr key={ri} className="border-b border-[var(--line)] last:border-0">
                            {evalRes.sqlColumns!.map((c) => (
                              <td key={c} className="px-2.5 py-1.5 ws-mono">
                                {String(row[c] ?? 'NULL')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {evalRes.passed && (
                  <p className="text-[var(--on-surface)] font-medium pt-1">
                    <strong>{m.lesson.whyHeading}</strong> {step.whyNote}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. Xulosa (3 self-check questions + transfer) */}
        {step.kind === 'xulosa' && (
          <div className="space-y-5">
            {step.questions.map((q, qi) => (
              <fieldset
                key={q.question}
                className="rounded-[var(--r-card)] bg-[var(--surface)] border border-[var(--line-strong)] p-4 space-y-2.5"
              >
                <legend className="text-sm font-extrabold text-[var(--on-surface)] px-1">
                  {qi + 1}. {q.question}
                </legend>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => {
                    const picked = summaryAnswers[qi] === oi;
                    const okChoice = summaryChecked && oi === q.correctIndex;
                    const badChoice = summaryChecked && picked && oi !== q.correctIndex;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        role="radio"
                        aria-checked={picked}
                        onClick={() => {
                          playSound('tap');
                          setSummaryChecked(false);
                          setSummaryAnswers((prev) => {
                            const next: [number | null, number | null, number | null] = [...prev];
                            next[qi] = oi;
                            return next;
                          });
                        }}
                        className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-[var(--r-card)] border-2 text-sm font-semibold cursor-pointer ${
                          badChoice
                            ? 'border-[var(--warn)] text-[var(--warn-ink)] bg-[var(--surface-inset)]'
                            : okChoice && picked
                              ? 'border-[var(--ok)] text-[var(--ok-ink)] bg-[var(--surface-inset)]'
                              : picked
                                ? 'border-[var(--accent)] bg-[var(--surface-inset)] text-[var(--on-surface)]'
                                : 'border-[var(--line)] bg-[var(--surface-raised)] text-[var(--on-surface)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {summaryChecked && summaryAnswers[qi] !== q.correctIndex && (
                  <p className="text-xs font-bold text-[var(--warn-ink)]">
                    {q.options[summaryAnswers[qi] ?? 0]?.whyWrong ?? m.lesson.wrongGentle}
                  </p>
                )}
              </fieldset>
            ))}

            <button
              type="button"
              disabled={summaryAnswers.some((v) => v === null)}
              onClick={handleCheckSummary}
              className="ws-key ws-key--primary text-sm"
            >
              {m.lesson.checkBtn}
            </button>

            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 space-y-2 text-sm">
              <p className="font-bold text-[var(--info-ink)]">Keyingi qadam (amaliy bogʻlash):</p>
              <p className="text-[var(--on-surface)]">{step.transferPrompt}</p>
              <p className="text-[var(--on-surface-muted)]">{step.summaryNote}</p>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              if (stepIdx > 0) setStepIdx((i) => i - 1);
            }}
            className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
          >
            ← {m.lesson.prevBtn}
          </button>

          <button
            type="button"
            disabled={!canAdvance}
            onClick={goNextStep}
            className="ws-key ws-key--primary text-sm"
          >
            {stepIdx === lesson.steps.length - 1 ? m.lesson.finishBtn : `${m.lesson.nextBtn} →`}
          </button>
        </div>
      </article>
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { getLessonsForTrack, loadLessonById, TRACK_BY_ID } from '@/content';
import type { LessonDefinition } from '@/content/types';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { progress, recordLessonResult, recordPredictCorrect } from '@/engine/store';
import { UZ } from '@/i18n/uz';
import { GlossaryText } from '@/ui/GlossaryText';
import { QadamlabBajar } from '@/ui/QadamlabBajar';
import { CheckIcon, PlayIcon } from '@/ui/icons';

interface LessonPageProps {
  id: string;
}

export function LessonPage({ id }: LessonPageProps): JSX.Element {
  const [lesson, setLesson] = useState<LessonDefinition | null>(null);
  const [loading, setLoading] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [easyRetryMode, setEasyRetryMode] = useState(false);
  const [finished, setFinished] = useState<{ mastered: boolean; xpAwarded: number; pct: number } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLesson(null);
    setStepIdx(0);
    setSelectedOpt(null);
    setChecked(false);
    setIsCorrect(false);
    setCorrectCount(0);
    setQuestionCount(0);
    setEasyRetryMode(false);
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

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-3">
        <p className="text-base font-bold text-[var(--on-surface-muted)]">Dars yuklanmoqda…</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">Dars topilmadi</h1>
        <button type="button" onClick={() => navigate('/yol')} className="ws-key ws-key--primary">
          {UZ.yol.backToMap}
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

  const handleCheckAnswer = () => {
    if (selectedOpt === null) return;
    if (step.kind !== 'predict' && step.kind !== 'check') return;

    const targetCorrect =
      easyRetryMode && step.kind === 'check' && step.easyRetryCorrectIndex !== undefined
        ? step.easyRetryCorrectIndex
        : step.correctIndex;

    const ok = selectedOpt === targetCorrect;
    setChecked(true);
    setIsCorrect(ok);

    if (ok) {
      playSound('success');
      if (step.kind === 'predict') recordPredictCorrect();
      if (!easyRetryMode) {
        setCorrectCount((c) => c + 1);
        setQuestionCount((q) => q + 1);
      }
    } else {
      playSound('softError');
      if (!easyRetryMode) {
        setQuestionCount((q) => q + 1);
      }
    }
  };

  const goNextStep = () => {
    playSound('tap');
    if (stepIdx < lesson.steps.length - 1) {
      setStepIdx((i) => i + 1);
      setSelectedOpt(null);
      setChecked(false);
      setIsCorrect(false);
      setEasyRetryMode(false);
      return;
    }

    // Complete lesson
    const scorePct =
      questionCount === 0 ? 100 : Math.round((correctCount / questionCount) * 100);

    if (
      scorePct < 80 &&
      !easyRetryMode &&
      step.kind === 'check' &&
      step.easyRetryOptions &&
      step.easyRetryOptions.length > 0
    ) {
      setEasyRetryMode(true);
      setSelectedOpt(null);
      setChecked(false);
      setIsCorrect(false);
      return;
    }

    const effectivePct = easyRetryMode ? Math.max(85, scorePct) : scorePct;
    const res = recordLessonResult(lesson.id, effectivePct);
    if (res.mastered) {
      playSound('levelUp');
      fireGirihConfetti();
    }
    setFinished({ mastered: res.mastered, xpAwarded: res.xpAwarded, pct: effectivePct });
  };

  const canAdvance =
    step.kind === 'hook' ||
    step.kind === 'explain' ||
    step.kind === 'interact' ||
    (checked && (isCorrect || step.kind === 'predict'));

  if (finished) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--ok)] p-6 sm:p-8 shadow-[var(--sh-3)] text-center space-y-4 ws-ok-pop">
          <div className="w-14 h-14 mx-auto rounded-full bg-[var(--c-glaze)] text-[#06211d] flex items-center justify-center">
            <CheckIcon size={28} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--on-surface)]">
            {UZ.lesson.masteredTitle}
          </h1>
          <p className="text-base text-[var(--on-surface-muted)]">
            {lesson.title} · Natija: <strong className="text-[var(--on-surface)]">{finished.pct}%</strong> ·{' '}
            <strong className="text-[var(--reward-ink)]">+{finished.xpAwarded} XP</strong>
          </p>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Ushbu mavzu ertaga oraliqli takrorlash navbatiga qoʻshildi.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/yol/${lesson.track}`)}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
            >
              Bekatga qaytish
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
                Oʻyinda mustahkamlash →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const activeOptions =
    easyRetryMode && step.kind === 'check' && step.easyRetryOptions
      ? step.easyRetryOptions
      : step.kind === 'predict' || step.kind === 'check'
        ? step.options
        : [];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Distraction-Free Lesson Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(`/yol/${lesson.track}`)}
          aria-label={UZ.lesson.exit}
          className="min-w-[48px] min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface-raised)] font-extrabold text-lg text-[var(--on-surface)] cursor-pointer"
        >
          ×
        </button>

        <div className="flex-1 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--on-surface-muted)]">
            <span>
              {track?.city} · {lesson.title}
            </span>
            <span className="ws-tabular">
              {UZ.lesson.stepLabel} {stepIdx + 1}/{lesson.steps.length} · {UZ.lesson.stepTypes[step.kind]}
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

      {/* Main Step Card */}
      <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-7 shadow-[var(--sh-2)] space-y-5">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--on-surface)]">{step.title}</h1>

        {step.kind === 'hook' && (
          <div className="space-y-4">
            <GlossaryText text={step.prompt} termIds={lesson.terms} />
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 text-sm font-semibold text-[var(--on-surface)]">
              {step.exampleNote}
            </div>
          </div>
        )}

        {step.kind === 'explain' && (
          <div className="space-y-4">
            <GlossaryText text={step.body} termIds={lesson.terms} />
            <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 text-sm font-bold text-[var(--info-ink)]">
              Asosiy xulosa: {step.takeaway}
            </div>
          </div>
        )}

        {step.kind === 'interact' && (
          <div className="space-y-4">
            <GlossaryText text={step.instruction} termIds={lesson.terms} />
            {step.mode === 'stepper' && step.initialCode && (
              <QadamlabBajar initialCode={step.initialCode} editable />
            )}
            {step.mode === 'game-preview' && step.gameId && (
              <div className="rounded-[var(--r-card)] bg-[var(--c-blueprint)] text-[var(--c-chalk)] p-5 space-y-3">
                <p className="text-sm text-[var(--c-chalk-muted)]">
                  Nazariyani darhol oʻyin ustaxonasida sinab koʻring:
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/oyin/${step.gameId}${step.gameLevelId ? `?level=${step.gameLevelId}` : ''}`)
                  }
                  className="ws-key ws-key--glaze text-sm"
                >
                  <PlayIcon size={16} />
                  <span>Oʻyinni ochish</span>
                </button>
              </div>
            )}
          </div>
        )}

        {(step.kind === 'predict' || step.kind === 'check') && (
          <div className="space-y-4">
            {easyRetryMode && (
              <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--reward)] p-3 text-sm font-bold text-[var(--reward-ink)]">
                {UZ.lesson.retryEasy}
              </div>
            )}

            <p className="text-base font-semibold text-[var(--on-surface)]">
              {easyRetryMode && step.kind === 'check' && step.easyRetryPrompt
                ? step.easyRetryPrompt
                : step.question}
            </p>

            {step.code && (
              <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint)] text-[var(--c-chalk)] p-4 ws-mono text-sm overflow-x-auto">
                {step.code}
              </pre>
            )}

            <div className="space-y-2.5" role="radiogroup" aria-label="Javob variantlari">
              {activeOptions.map((opt, idx) => {
                const picked = selectedOpt === idx;
                const chosenWrong = checked && picked && !isCorrect;
                const chosenRight = checked && picked && isCorrect;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    role="radio"
                    aria-checked={picked}
                    onClick={() => {
                      playSound('tap');
                      setSelectedOpt(idx);
                      setChecked(false);
                    }}
                    className={`w-full text-left min-h-[48px] px-4 py-3 rounded-[var(--r-card)] border-2 font-semibold text-sm sm:text-base cursor-pointer transition-colors ${
                      chosenWrong
                        ? 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)] ws-err-sway'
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

            {checked && (
              <div
                role="status"
                className={`rounded-[var(--r-card)] border-2 p-3.5 text-sm font-semibold ${
                  isCorrect
                    ? 'border-[var(--ok)] bg-[var(--surface-inset)] text-[var(--ok-ink)]'
                    : 'border-[var(--warn)] bg-[var(--surface-inset)] text-[var(--warn-ink)]'
                }`}
              >
                {isCorrect ? (
                  <p>
                    {UZ.lesson.okNotice}{' '}
                    {step.kind === 'predict' ? step.revealNote : ''}
                  </p>
                ) : (
                  <p>
                    {activeOptions[selectedOpt ?? 0]?.whyWrong ?? UZ.lesson.wrongGentle}
                    {step.kind === 'predict' ? ` (${step.revealNote})` : ''}
                  </p>
                )}
              </div>
            )}

            {!checked && (
              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={selectedOpt === null}
                className="ws-key ws-key--primary"
              >
                {UZ.lesson.checkBtn}
              </button>
            )}
          </div>
        )}

        {/* Footer step controls */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--line)]">
          <button
            type="button"
            onClick={() => {
              if (stepIdx > 0) {
                setStepIdx((i) => i - 1);
                setSelectedOpt(null);
                setChecked(false);
                setIsCorrect(false);
              }
            }}
            disabled={stepIdx === 0}
            className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
          >
            ← {UZ.lesson.prevBtn}
          </button>

          <button
            type="button"
            onClick={goNextStep}
            disabled={!canAdvance}
            className="ws-key ws-key--primary text-sm"
          >
            {stepIdx === lesson.steps.length - 1 ? UZ.lesson.finishBtn : `${UZ.lesson.nextBtn} →`}
          </button>
        </div>
      </article>

      {/* Subtle status footer */}
      <p className="text-center text-xs text-[var(--on-surface-muted)]">
        {progress.value.lessons[lesson.id]?.completed
          ? `Avvalgi eng yaxshi natija: ${progress.value.lessons[lesson.id]?.masteryScore}%`
          : `Maqsad: kamida 80% natija bilan oʻzlashtirish`}
      </p>
    </div>
  );
}

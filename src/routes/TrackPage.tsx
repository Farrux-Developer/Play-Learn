import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  getLessonsForTrack,
  getTrackCompletion,
  isLessonUnlocked,
  TRACK_BY_ID,
} from '@/content';
import {
  buildStageProjectContent,
  STAGE_CHECKPOINT_BY_TRACK,
  triggerArtifactDownload,
} from '@/content/stationExtras';
import { downloadStationCertificatePng } from '@/engine/certificate';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import {
  getIsoDate,
  progress,
  recordStageCheckpointPass,
  saveUserProject,
} from '@/engine/store';
import { GAME_BY_ID } from '@/games/catalog';
import { currentMessages, STAGE_TRANSLATIONS } from '@/i18n';
import { HtmlSandboxPreview } from '@/ui/HtmlSandboxPreview';
import { PlacementModal } from '@/ui/PlacementModal';
import { CheckIcon, DownloadIcon, LockIcon, PlayIcon } from '@/ui/icons';

interface TrackPageProps {
  trek: string;
}

export function TrackPage({ trek }: TrackPageProps): JSX.Element {
  const track = TRACK_BY_ID.get(trek);
  const state = progress.value;
  const m = currentMessages.value;
  const locale = state.settings.locale;

  const [checkpointOpen, setCheckpointOpen] = useState(false);
  const [checkpointOpt, setCheckpointOpt] = useState<number | null>(null);
  const [checkpointFeedback, setCheckpointFeedback] = useState<string>('');
  const [projectPreviewOpen, setProjectPreviewOpen] = useState(false);
  const [placementOpen, setPlacementOpen] = useState(false);

  if (!track) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">Bosqich topilmadi</h1>
        <button type="button" onClick={() => navigate('/yol')} className="ws-key ws-key--primary">
          {m.yol.backToMap}
        </button>
      </div>
    );
  }

  const tMeta = STAGE_TRANSLATIONS[locale]?.[track.id];
  const lessons = getLessonsForTrack(track.id);
  const comp = getTrackCompletion(track, state);
  const checkpointSpec = STAGE_CHECKPOINT_BY_TRACK[track.id];
  const checkpointPassed = Boolean(state.checkpoints[track.id]);
  const allLessonsDone = comp.total > 0 && comp.done === comp.total;
  const canDownloadCert = allLessonsDone && checkpointPassed;

  const solvedGamesCount = Object.values(state.games).reduce(
    (sum, g) => sum + Object.keys(g).length,
    0
  );
  const masteredSkillsCount = Object.values(state.skills).filter(
    (s) => s.status === 'ozlashtirildi'
  ).length;
  const completedLessonsCount = Object.values(state.lessons).filter((l) => l.completed).length;

  const generatedProjectCode = buildStageProjectContent(
    track.id,
    state.profile.name,
    {
      masteredSkills: masteredSkillsCount,
      completedLessons: completedLessonsCount,
      solvedGames: solvedGamesCount,
    }
  );

  const handleCheckCheckpoint = () => {
    if (!checkpointSpec || checkpointOpt === null) return;
    if (checkpointOpt === checkpointSpec.correctIdx) {
      playSound('milestone');
      recordStageCheckpointPass(track.id);
      setCheckpointFeedback(checkpointSpec.winNote);
    } else {
      playSound('softError');
      setCheckpointFeedback(checkpointSpec.retryHint);
    }
  };

  const handleSaveAndDownloadProject = () => {
    if (!checkpointSpec) return;
    playSound('success');
    saveUserProject({
      id: `stage-${track.id}`,
      stageId: track.id,
      title: track.projectTitle,
      fileName: checkpointSpec.projectFileName,
      mime: checkpointSpec.projectMime,
      code: generatedProjectCode,
    });
    triggerArtifactDownload(
      checkpointSpec.projectFileName,
      generatedProjectCode,
      checkpointSpec.projectMime
    );
    setProjectPreviewOpen(true);
  };

  const handleDownloadCert = () => {
    void downloadStationCertificatePng({
      learnerName: state.profile.name || 'Oʻquvchi',
      stationTitle: tMeta?.title ?? track.title,
      stationCity: track.city,
      dateStr: getIsoDate(),
      slug: track.id,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/yol')}
          className="ws-key bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm"
        >
          ← {m.yol.backToMap}
        </button>
        <button
          type="button"
          onClick={() => setPlacementOpen(true)}
          className="ws-key bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm"
        >
          {m.yol.placementBtn}
        </button>
      </div>

      {/* Stage Header & Learning Outcomes */}
      <header
        style={{ borderTopColor: `var(--stage-${track.id})`, borderTopWidth: '6px' }}
        className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-7 shadow-[var(--sh-2)] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
            {track.order}-bosqich · {track.city}
          </span>
          <span className="text-xs font-bold text-[var(--on-surface-muted)] ws-tabular">
            {comp.done}/{comp.total} {m.yol.lessonsUnit}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {tMeta?.title ?? track.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">
          {tMeta?.subtitle ?? track.subtitle}
        </p>

        <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] p-4 space-y-2">
          <h2 className="text-sm font-extrabold text-[var(--on-surface)]">{m.yol.outcomesHeading}:</h2>
          <ul className="space-y-1.5">
            {(tMeta?.outcomes ?? track.outcomes).map((out) => (
              <li key={out} className="flex items-start gap-2 text-sm text-[var(--on-surface)]">
                <CheckIcon size={16} className="text-[var(--ok-ink)] shrink-0 mt-0.5" />
                <span>{out}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[var(--on-surface-muted)]">{m.skills.ruleHint}</p>
      </header>

      {/* Ordered Lessons */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">Darslar ({lessons.length})</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {lessons.map((lesson) => {
            const unlocked = isLessonUnlocked(lesson, state);
            const lp = state.lessons[lesson.id];
            const skillRec = state.skills[lesson.skillId];
            const skillStatus = skillRec?.status ?? 'boshlanmagan';
            const skillLabel = m.skills[skillStatus];

            return (
              <article
                key={lesson.id}
                className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-1)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                    <span className="text-[var(--on-surface-muted)] ws-tabular">
                      {lesson.order}-dars · ~{lesson.minutes} daqiqa
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded border ${
                        skillStatus === 'ozlashtirildi'
                          ? 'border-[var(--ok)] text-[var(--ok-ink)] bg-[var(--surface-inset)]'
                          : skillStatus === 'mashq'
                            ? 'border-[var(--info)] text-[var(--info-ink)] bg-[var(--surface-inset)]'
                            : 'border-[var(--line)] text-[var(--on-surface-muted)]'
                      }`}
                    >
                      {skillLabel}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-[var(--on-surface)]">{lesson.title}</h3>
                  <p className="text-sm text-[var(--on-surface-muted)]">{lesson.objectives[0]}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
                  {lp?.completed ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ok-ink)]">
                      <CheckIcon size={15} />
                      <span>{lp.unassistedCompleted ? 'Yordamsiz bajarildi' : m.yol.doneLabel}</span>
                    </span>
                  ) : !unlocked ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--on-surface-muted)]">
                      <LockIcon size={14} />
                      <span>{m.yol.lockReason}</span>
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[var(--info-ink)]">Ochiq</span>
                  )}

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => navigate(`/dars/${lesson.id}`)}
                    className={`ws-key text-xs px-3 py-1.5 ${
                      unlocked ? 'ws-key--primary' : 'bg-[var(--surface-inset)] text-[var(--on-surface-muted)]'
                    }`}
                  >
                    <PlayIcon size={14} />
                    <span>{lp?.completed ? m.game.replay : m.home.continueBtn}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {track.plannedLessonTitles && track.plannedLessonTitles.length > 0 && (
          <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-4 space-y-2">
            <h3 className="text-sm font-extrabold text-[var(--on-surface)]">
              Keyingi kengaytiriladigan mavzular xaritasi ({track.plannedLessonTitles.length})
            </h3>
            <ul className="grid gap-1.5 sm:grid-cols-2 text-xs text-[var(--on-surface-muted)]">
              {track.plannedLessonTitles.map((title) => (
                <li key={title}>• {title}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Companion Games */}
      {track.gameIds.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-[var(--on-surface)]">Amaliy oʻyinlar</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {track.gameIds.map((gId) => {
              const g = GAME_BY_ID.get(gId);
              if (!g) return null;
              const solved = Object.keys(state.games[g.id] ?? {}).length;
              return (
                <article
                  key={g.id}
                  className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="text-base font-extrabold text-[var(--on-surface)]">{g.title}</h3>
                    <p className="text-xs text-[var(--on-surface-muted)] mt-1">{g.shortDesc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--ok-ink)] ws-tabular">
                      {solved}/{g.levelCount} {m.yol.doneLabel.toLowerCase()}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(`/oyin/${g.id}`)}
                      className="ws-key ws-key--glaze text-xs px-3 py-1.5"
                    >
                      <PlayIcon size={14} />
                      <span>{m.game.playBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Stage Checkpoint, Project Artifact & Certificate */}
      {checkpointSpec && (
        <section className="grid gap-4 md:grid-cols-2">
          <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[var(--on-surface)]">
                {m.yol.checkpointLabel}
              </h2>
              {checkpointPassed && <CheckIcon size={18} className="text-[var(--ok-ink)]" />}
            </div>
            <p className="text-sm text-[var(--on-surface-muted)]">{track.checkpointTitle}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCheckpointFeedback('');
                  setCheckpointOpt(null);
                  setCheckpointOpen(true);
                }}
                className="ws-key ws-key--primary text-sm"
              >
                {checkpointPassed ? 'Qayta tekshirish' : 'Tekshiruvni ochish'}
              </button>
              <button
                type="button"
                disabled={!canDownloadCert}
                onClick={handleDownloadCert}
                className={`ws-key text-sm ${
                  canDownloadCert
                    ? 'ws-key--glaze'
                    : 'bg-[var(--surface-inset)] text-[var(--on-surface-muted)]'
                }`}
              >
                <DownloadIcon size={16} />
                <span>{m.yol.certLabel}</span>
              </button>
            </div>
            {!canDownloadCert && (
              <p className="text-xs text-[var(--on-surface-muted)]">{m.yol.certLocked}</p>
            )}
          </article>

          <article className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{m.yol.projectLabel}</h2>
            <p className="text-sm font-bold text-[var(--on-surface)]">{track.projectTitle}</p>
            <p className="text-sm text-[var(--on-surface-muted)]">{checkpointSpec.projectDesc}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSaveAndDownloadProject}
                className="ws-key ws-key--glaze text-sm"
              >
                <DownloadIcon size={16} />
                <span>Saqlash va yuklab olish</span>
              </button>
              <button
                type="button"
                onClick={() => setProjectPreviewOpen((v) => !v)}
                className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                {projectPreviewOpen ? 'Yashirish' : 'Namuna kodini koʻrish'}
              </button>
            </div>
          </article>
        </section>
      )}

      {projectPreviewOpen && checkpointSpec && (
        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[var(--on-surface)]">
              {checkpointSpec.projectFileName}
            </h3>
            <button
              type="button"
              onClick={() => navigate('/loyihalar')}
              className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer bg-transparent border-0"
            >
              {m.nav.projects} →
            </button>
          </div>
          {checkpointSpec.projectFileName.endsWith('.html') ? (
            <HtmlSandboxPreview html={generatedProjectCode} title={track.projectTitle} height={260} />
          ) : (
            <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-4 ws-mono text-xs overflow-x-auto">
              {generatedProjectCode}
            </pre>
          )}
        </section>
      )}

      {/* Stage Checkpoint Modal */}
      {checkpointOpen && checkpointSpec && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stage-checkpoint-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCheckpointOpen(false);
          }}
        >
          <div className="max-w-lg w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-6 shadow-[var(--sh-3)] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 id="stage-checkpoint-title" className="text-lg font-extrabold text-[var(--on-surface)]">
                {track.checkpointTitle}
              </h2>
              <button
                type="button"
                onClick={() => setCheckpointOpen(false)}
                aria-label="Yopish"
                className="min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] font-bold cursor-pointer"
              >
                ×
              </button>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[var(--on-surface)]">
              {checkpointSpec.question}
            </p>
            <div className="space-y-2" role="radiogroup" aria-label={track.checkpointTitle}>
              {checkpointSpec.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={checkpointOpt === idx}
                  onClick={() => {
                    setCheckpointOpt(idx);
                    setCheckpointFeedback('');
                  }}
                  className={`w-full min-h-[48px] text-left px-4 py-3 rounded-[var(--r-card)] border-2 text-sm font-semibold cursor-pointer ${
                    checkpointOpt === idx
                      ? 'border-[var(--accent)] bg-[var(--surface-inset)] text-[var(--on-surface)]'
                      : 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--on-surface)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {checkpointFeedback && (
              <p
                role="status"
                className={`text-sm font-bold ${
                  checkpointPassed ? 'text-[var(--ok-ink)]' : 'text-[var(--warn-ink)]'
                }`}
              >
                {checkpointFeedback}
              </p>
            )}
            <button
              type="button"
              disabled={checkpointOpt === null}
              onClick={handleCheckCheckpoint}
              className="ws-key ws-key--primary w-full text-sm"
            >
              {m.lesson.checkBtn}
            </button>
          </div>
        </div>
      )}

      <PlacementModal open={placementOpen} onClose={() => setPlacementOpen(false)} />
    </div>
  );
}

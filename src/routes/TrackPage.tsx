import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  getLessonsForTrack,
  getTrackCompletion,
  isLessonUnlocked,
  TRACK_BY_ID,
} from '@/content';
import {
  buildStationProjectContent,
  STATION_BOSS_BY_TRACK,
  triggerArtifactDownload,
} from '@/content/stationExtras';
import { downloadStationCertificatePng } from '@/engine/certificate';
import { fireGirihConfetti } from '@/engine/confetti';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import {
  getIsoDate,
  progress,
  recordLessonResult,
  recordStationBossPass,
  totalStars,
} from '@/engine/store';
import { GAME_BY_ID } from '@/games/catalog';
import { UZ } from '@/i18n/uz';
import { CheckIcon, DownloadIcon, LockIcon, PlayIcon } from '@/ui/icons';

interface TrackPageProps {
  trek: string;
}

export function TrackPage({ trek }: TrackPageProps): JSX.Element {
  const track = TRACK_BY_ID.get(trek);
  const state = progress.value;
  const stars = totalStars.value;
  const [previewAll, setPreviewAll] = useState(false);
  const [skipModalOpen, setSkipModalOpen] = useState(false);
  const [skipChoice, setSkipChoice] = useState<number | null>(null);
  const [skipMsg, setSkipMsg] = useState('');
  const [bossModalOpen, setBossModalOpen] = useState(false);
  const [bossChoice, setBossChoice] = useState<number | null>(null);
  const [bossMsg, setBossMsg] = useState('');
  const [projectStatus, setProjectStatus] = useState('');

  if (!track) {
    return (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[var(--on-surface)]">Bekat topilmadi</h1>
        <button type="button" onClick={() => navigate('/yol')} className="ws-key ws-key--primary">
          {UZ.yol.backToMap}
        </button>
      </div>
    );
  }

  const lessons = getLessonsForTrack(track.id);
  const stats = getTrackCompletion(track, state);
  const trackGames = track.gameIds
    .map((id) => GAME_BY_ID.get(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));
  const bossSpec = STATION_BOSS_BY_TRACK[track.id];
  const bossPassed = Boolean(state.bosses?.[track.id]);
  const allCompleted = stats.total > 0 && stats.done === stats.total;

  const handleOpenLesson = (e: Event, id: string) => {
    e.preventDefault();
    navigate(`/dars/${id}`);
  };

  const handleDownloadCert = async () => {
    playSound('levelUp');
    await downloadStationCertificatePng({
      learnerName: state.profile.name || 'Oʻquvchi',
      stationTitle: track.title,
      stationCity: track.city,
      dateStr: getIsoDate(),
      slug: track.id,
    });
  };

  const handleDownloadProject = () => {
    if (!bossSpec) return;
    playSound('success');
    const completedTotal = Object.values(state.lessons).filter((l) => l.completed).length;
    const content = buildStationProjectContent(track.id, state.profile.name, {
      xp: state.xp,
      badgesCount: state.badges.length,
      starsCount: stars,
      completedLessons: completedTotal,
    });
    triggerArtifactDownload(bossSpec.projectFileName, content, bossSpec.projectMime);
    setProjectStatus(`${bossSpec.projectFileName} yuklab olindi.`);
  };

  const handleSkipSubmit = () => {
    if (!bossSpec || skipChoice === null) return;
    if (skipChoice === bossSpec.correctIdx) {
      playSound('success');
      for (const l of lessons.slice(0, Math.min(3, lessons.length))) {
        recordLessonResult(l.id, 90);
      }
      setSkipModalOpen(false);
      setSkipMsg('Dastlabki 3 ta dars tezkor sinov orqali ochildi.');
    } else {
      playSound('softError');
      setSkipMsg(bossSpec.retryHint);
    }
  };

  const handleBossSubmit = () => {
    if (!bossSpec || bossChoice === null) return;
    if (bossChoice === bossSpec.correctIdx) {
      const res = recordStationBossPass(track.id);
      playSound('levelUp');
      fireGirihConfetti();
      setBossMsg(
        res.xpAwarded > 0
          ? `${bossSpec.winNote} (+${res.xpAwarded} XP)`
          : bossSpec.winNote
      );
    } else {
      playSound('softError');
      setBossMsg(bossSpec.retryHint);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/yol')}
          className="ws-key bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm"
        >
          ← {UZ.yol.backToMap}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewAll((p) => !p)}
            className="ws-key bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm"
          >
            {previewAll ? 'Tartib rejimiga qaytish' : 'Barchasini koʻrib chiqish'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSkipChoice(null);
              setSkipMsg('');
              setSkipModalOpen(true);
            }}
            className="ws-key ws-key--primary text-sm"
          >
            {UZ.yol.skipTestBtn}
          </button>
        </div>
      </div>

      {/* Station Header */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-2)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className="text-sm font-extrabold uppercase tracking-wider"
            style={{ color: `var(--station-${track.id})` }}
          >
            {track.order}-bekat · {track.city}
          </p>
          {bossPassed && (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--ok-ink)]">
              <CheckIcon size={14} /> Boss sinovi topshirildi
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {track.title}
        </h1>
        <p className="text-base text-[var(--on-surface-muted)]">{track.subtitle}</p>
        {skipMsg && <p className="text-sm font-bold text-[var(--ok-ink)]">{skipMsg}</p>}
      </section>

      {/* Ordered Lessons */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
          Darslar ({stats.done}/{stats.total})
        </h2>
        <div className="space-y-3">
          {lessons.map((lesson) => {
            const lp = state.lessons[lesson.id];
            const unlocked = previewAll || isLessonUnlocked(lesson, state);
            return (
              <article
                key={lesson.id}
                className={`rounded-[var(--r-panel)] border-2 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 ${
                  lp?.completed
                    ? 'bg-[var(--surface-raised)] border-[var(--ok)]'
                    : unlocked
                      ? 'bg-[var(--surface-raised)] border-[var(--line-strong)] shadow-[var(--sh-1)]'
                      : 'bg-[var(--surface-inset)] border-[var(--line)] opacity-85'
                }`}
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--on-surface-muted)]">
                    <span>{lesson.order}-dars</span>
                    <span>·</span>
                    <span>{lesson.minutes} daqiqa</span>
                    <span>·</span>
                    <span>{UZ.game.tierLabels[lesson.difficulty]}</span>
                    {lp?.completed && (
                      <span className="inline-flex items-center gap-1 text-[var(--ok-ink)]">
                        <CheckIcon size={14} /> {lp.masteryScore}%
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-[var(--on-surface)]">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-[var(--on-surface-muted)]">
                    {lesson.objectives[0]}
                  </p>
                </div>

                {unlocked ? (
                  <a
                    href={`/dars/${lesson.id}`}
                    onClick={(e) => handleOpenLesson(e, lesson.id)}
                    className="ws-key ws-key--primary no-underline text-sm"
                  >
                    <PlayIcon size={16} />
                    <span>{lp?.completed ? 'Qayta koʻrish' : 'Boshlash'}</span>
                  </a>
                ) : (
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--on-surface-muted)]">
                    <LockIcon size={16} />
                    <span>{UZ.yol.lockReason}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Station Games + Boss + Project + Certificate */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">Bekat oʻyinlari</h2>
          <div className="space-y-2.5">
            {trackGames.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-[var(--r-card)] bg-[var(--surface-inset)] p-3"
              >
                <div>
                  <div className="font-bold text-sm text-[var(--on-surface)]">{g.title}</div>
                  <div className="text-xs text-[var(--on-surface-muted)]">{g.shortDesc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/oyin/${g.id}`)}
                  className="ws-key ws-key--glaze text-xs min-h-[44px] px-3 py-1 shrink-0"
                >
                  {UZ.game.playBtn}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">
            {UZ.yol.bossLabel} &amp; {UZ.yol.projectLabel}
          </h2>
          <p className="text-sm text-[var(--on-surface)]">
            <strong>Boss:</strong> {track.bossTitle}
          </p>
          <p className="text-sm text-[var(--on-surface)]">
            <strong>Loyiha:</strong> {track.projectTitle}
          </p>
          {bossSpec && (
            <p className="text-xs text-[var(--on-surface-muted)]">{bossSpec.projectDesc}</p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {bossSpec && (
              <button
                type="button"
                onClick={() => {
                  setBossChoice(null);
                  setBossMsg('');
                  setBossModalOpen(true);
                }}
                className="ws-key ws-key--primary text-sm"
              >
                {bossPassed ? 'Boss sinovini qayta ochish' : 'Boss sinovini topshirish'}
              </button>
            )}

            {bossSpec && (
              <button
                type="button"
                onClick={handleDownloadProject}
                className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                <DownloadIcon size={16} />
                <span>{bossSpec.projectFileName}</span>
              </button>
            )}
          </div>

          {projectStatus && (
            <p role="status" className="text-xs font-bold text-[var(--ok-ink)]">
              {projectStatus}
            </p>
          )}

          <div className="pt-2 border-t border-[var(--line)] space-y-2">
            {allCompleted ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCert}
                  className="ws-key ws-key--glaze text-sm"
                >
                  <DownloadIcon size={16} />
                  <span>{UZ.yol.certLabel}</span>
                </button>
              </div>
            ) : (
              <p className="text-sm text-[var(--on-surface-muted)]">{UZ.yol.certLocked}</p>
            )}
          </div>
        </div>
      </section>

      {/* Station Boss Modal */}
      {bossModalOpen && bossSpec && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="boss-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="max-w-lg w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="boss-modal-title" className="text-xl font-extrabold text-[var(--on-surface)]">
              {track.city} Boss sinovi — {track.bossTitle}
            </h2>
            <p className="text-sm text-[var(--on-surface)]">{bossSpec.question}</p>
            <div className="space-y-2">
              {bossSpec.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setBossChoice(idx)}
                  className={`w-full text-left p-3 rounded-[var(--r-card)] border-2 text-sm font-semibold cursor-pointer ${
                    bossChoice === idx
                      ? 'border-[var(--accent)] bg-[var(--surface-inset)]'
                      : 'border-[var(--line-strong)] bg-[var(--surface)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {bossMsg && (
              <p
                role="status"
                className={`text-sm font-bold ${
                  bossChoice === bossSpec.correctIdx ? 'text-[var(--ok-ink)]' : 'text-[var(--warn-ink)]'
                }`}
              >
                {bossMsg}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBossModalOpen(false)}
                className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                Yopish
              </button>
              <button
                type="button"
                onClick={handleBossSubmit}
                disabled={bossChoice === null}
                className="ws-key ws-key--primary text-sm"
              >
                Tekshirish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Station Diagnostic Skip-Test Modal */}
      {skipModalOpen && bossSpec && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skip-test-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="max-w-lg w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="skip-test-title" className="text-xl font-extrabold text-[var(--on-surface)]">
              Tezkor tekshiruv — {track.city}
            </h2>
            <p className="text-sm text-[var(--on-surface)]">{bossSpec.question}</p>
            <div className="space-y-2">
              {bossSpec.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSkipChoice(idx)}
                  className={`w-full text-left p-3 rounded-[var(--r-card)] border-2 text-sm font-semibold cursor-pointer ${
                    skipChoice === idx
                      ? 'border-[var(--accent)] bg-[var(--surface-inset)]'
                      : 'border-[var(--line-strong)] bg-[var(--surface)]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {skipMsg && <p className="text-sm font-bold text-[var(--warn-ink)]">{skipMsg}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSkipModalOpen(false)}
                className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                Bekor qilish
              </button>
              <button
                type="button"
                onClick={handleSkipSubmit}
                disabled={skipChoice === null}
                className="ws-key ws-key--primary text-sm"
              >
                Tasdiqlash
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

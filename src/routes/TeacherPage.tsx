import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { getLessonsForTrack, TRACKS, TRACK_BY_ID } from '@/content';
import { buildCertificateSvg, downloadStationCertificatePng } from '@/engine/certificate';
import { getIsoDate, progress } from '@/engine/store';
import { currentMessages, STAGE_TRANSLATIONS } from '@/i18n';
import { CheckIcon, DownloadIcon } from '@/ui/icons';

export function TeacherPage(): JSX.Element {
  const [selectedStageId, setSelectedStageId] = useState(TRACKS[0]?.id ?? 'samarqand');
  const state = progress.value;
  const m = currentMessages.value;
  const locale = state.settings.locale;

  const track = TRACK_BY_ID.get(selectedStageId) ?? TRACKS[0]!;
  const tMeta = STAGE_TRANSLATIONS[locale]?.[track.id];
  const lessons = getLessonsForTrack(track.id);
  const learnerName = state.profile.name || 'Oʻquvchi';
  const today = getIsoDate();

  const certSvg = buildCertificateSvg({
    learnerName,
    stationTitle: tMeta?.title ?? track.title,
    stationCity: track.city,
    dateStr: today,
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 no-print">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
            {m.teacher.title}
          </h1>
          <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">{m.teacher.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="ws-key ws-key--primary text-sm"
          >
            {m.teacher.printBtn}
          </button>
          <button
            type="button"
            onClick={() =>
              void downloadStationCertificatePng({
                learnerName,
                stationTitle: tMeta?.title ?? track.title,
                stationCity: track.city,
                dateStr: today,
                slug: track.id,
              })
            }
            className="ws-key ws-key--glaze text-sm"
          >
            <DownloadIcon size={16} />
            <span>{m.teacher.certBtn}</span>
          </button>
        </div>
      </header>

      <div className="max-w-sm no-print">
        <label
          htmlFor="teacher-stage-select"
          className="block text-sm font-bold text-[var(--on-surface)] mb-1"
        >
          {m.teacher.stageSelect}
        </label>
        <select
          id="teacher-stage-select"
          value={track.id}
          onChange={(e) => setSelectedStageId((e.target as HTMLSelectElement).value)}
          className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface-raised)] px-3 text-sm font-bold text-[var(--on-surface)]"
        >
          {TRACKS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.order}. {t.city} — {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Printable Lesson Plan & Outcomes */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 sm:p-7 space-y-5">
        <div className="border-b border-[var(--line)] pb-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--info-ink)]">
            {track.order}-bosqich · {track.city}
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--on-surface)]">
            {tMeta?.title ?? track.title}
          </h2>
          <p className="text-sm text-[var(--on-surface-muted)] mt-1">
            {tMeta?.subtitle ?? track.subtitle}
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-[var(--on-surface)]">
            {m.yol.outcomesHeading}
          </h3>
          <ul className="space-y-1.5">
            {(tMeta?.outcomes ?? track.outcomes).map((out) => (
              <li key={out} className="flex items-start gap-2 text-sm text-[var(--on-surface)]">
                <CheckIcon size={16} className="text-[var(--ok-ink)] shrink-0 mt-0.5" />
                <span>{out}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-extrabold text-[var(--on-surface)]">
            Darslar va koʻnikma jadvali
          </h3>
          <div className="overflow-x-auto rounded-[var(--r-card)] border border-[var(--line-strong)]">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[var(--surface-inset)] border-b border-[var(--line-strong)]">
                  <th className="px-3 py-2 font-extrabold">#</th>
                  <th className="px-3 py-2 font-extrabold">Dars</th>
                  <th className="px-3 py-2 font-extrabold">Koʻnikma ID</th>
                  <th className="px-3 py-2 font-extrabold">Asosiy maqsad</th>
                  <th className="px-3 py-2 font-extrabold">Holat</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((l) => {
                  const status = state.skills[l.skillId]?.status ?? 'boshlanmagan';
                  return (
                    <tr key={l.id} className="border-b border-[var(--line)] last:border-0">
                      <td className="px-3 py-2 ws-tabular font-bold">{l.order}</td>
                      <td className="px-3 py-2 font-bold">{l.title}</td>
                      <td className="px-3 py-2 ws-mono text-xs">{l.skillId}</td>
                      <td className="px-3 py-2 text-xs text-[var(--on-surface-muted)]">
                        {l.objectives[0]}
                      </td>
                      <td className="px-3 py-2 text-xs font-bold">{m.skills[status]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] p-4 space-y-1">
          <h3 className="text-sm font-extrabold text-[var(--on-surface)]">
            Raqamli baholarsiz koʻnikma mezoni
          </h3>
          <p className="text-xs text-[var(--on-surface-muted)]">{m.skills.ruleHint}</p>
        </div>
      </section>

      {/* Printable Certificate Preview */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
        <h2 className="text-lg font-extrabold text-[var(--on-surface)] no-print">
          Sertifikat namunasi ({learnerName})
        </h2>
        <div className="rounded-[var(--r-card)] overflow-hidden border border-[var(--line-strong)] bg-white">
          <img
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(certSvg)}`}
            alt={`${track.city} bosqichi sertifikati namunasi`}
            className="w-full h-auto block"
          />
        </div>
      </section>
    </div>
  );
}

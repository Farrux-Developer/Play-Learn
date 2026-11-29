import type { JSX } from 'preact';
import { TRACKS, TRACK_BY_ID } from '@/content';
import {
  buildStageProjectContent,
  STAGE_CHECKPOINT_BY_TRACK,
  triggerArtifactDownload,
} from '@/content/stationExtras';
import { navigate } from '@/engine/router';
import { progress, saveUserProject } from '@/engine/store';
import { currentMessages } from '@/i18n';
import { HtmlSandboxPreview } from '@/ui/HtmlSandboxPreview';
import { DownloadIcon, PlayIcon } from '@/ui/icons';

export function ProjectsPage(): JSX.Element {
  const state = progress.value;
  const m = currentMessages.value;
  const savedProjects = Object.values(state.projects).sort((a, b) =>
    b.updatedDate.localeCompare(a.updatedDate)
  );

  const solvedGamesCount = Object.values(state.games).reduce(
    (sum, g) => sum + Object.keys(g).length,
    0
  );
  const masteredSkillsCount = Object.values(state.skills).filter(
    (s) => s.status === 'ozlashtirildi'
  ).length;
  const completedLessonsCount = Object.values(state.lessons).filter((l) => l.completed).length;

  const generateStageProject = (stageId: string) => {
    const track = TRACK_BY_ID.get(stageId);
    const spec = STAGE_CHECKPOINT_BY_TRACK[stageId];
    if (!track || !spec) return;
    const code = buildStageProjectContent(stageId, state.profile.name, {
      masteredSkills: masteredSkillsCount,
      completedLessons: completedLessonsCount,
      solvedGames: solvedGamesCount,
    });
    saveUserProject({
      id: `stage-${stageId}`,
      stageId,
      title: track.projectTitle,
      fileName: spec.projectFileName,
      mime: spec.projectMime,
      code,
    });
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {m.projects.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">{m.projects.subtitle}</p>
      </header>

      {savedProjects.length === 0 ? (
        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6 space-y-4">
          <p className="text-sm sm:text-base text-[var(--on-surface-muted)]">{m.projects.empty}</p>
          <button type="button" onClick={() => navigate('/yol')} className="ws-key ws-key--primary text-sm">
            <PlayIcon size={16} />
            <span>{m.nav.yol}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {savedProjects.map((proj) => {
            const track = TRACK_BY_ID.get(proj.stageId);
            return (
              <article
                key={proj.id}
                style={{ borderLeftColor: `var(--stage-${proj.stageId})`, borderLeftWidth: '6px' }}
                className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3 shadow-[var(--sh-1)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-extrabold text-[var(--info-ink)]">
                      {track ? `${track.order}. ${track.city}` : proj.stageId} · {proj.updatedDate}
                    </p>
                    <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{proj.title}</h2>
                    <p className="text-xs ws-mono text-[var(--on-surface-muted)]">{proj.fileName}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => triggerArtifactDownload(proj.fileName, proj.code, proj.mime)}
                      className="ws-key ws-key--glaze text-xs px-3 py-1.5"
                    >
                      <DownloadIcon size={14} />
                      <span>{m.projects.downloadBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/yol/${proj.stageId}`)}
                      className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-xs px-3 py-1.5"
                    >
                      {m.projects.openStageBtn}
                    </button>
                  </div>
                </div>

                {proj.fileName.endsWith('.html') ? (
                  <HtmlSandboxPreview html={proj.code} title={proj.title} height={240} />
                ) : (
                  <pre className="rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] p-4 ws-mono text-xs overflow-x-auto">
                    {proj.code}
                  </pre>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Quick Stage Project Templates */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
          Bosqich loyihalarini tayyorlash
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((t) => {
            const spec = STAGE_CHECKPOINT_BY_TRACK[t.id];
            if (!spec) return null;
            return (
              <div
                key={t.id}
                className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border border-[var(--line-strong)] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-[var(--info-ink)]">
                    {t.order}. {t.city}
                  </div>
                  <div className="text-sm font-extrabold text-[var(--on-surface)] mt-0.5">
                    {t.projectTitle}
                  </div>
                  <div className="text-xs text-[var(--on-surface-muted)] mt-1">{spec.projectDesc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => generateStageProject(t.id)}
                  className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-xs w-full"
                >
                  Loyihalarimga qoʻshish
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

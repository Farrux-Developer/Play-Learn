import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { LESSON_SUMMARIES } from '@/content';
import { BADGES } from '@/engine/badges';
import {
  completedLessonCount,
  exportProgressJson,
  getIsoDate,
  importProgressJson,
  masteredSkillCount,
  progress,
  resetProgress,
  updateProfileName,
  updateSettings,
  type Locale,
  type ThemePreference,
} from '@/engine/store';
import { currentMessages, ensureDyslexiaFont, ensureLocaleAssets } from '@/i18n';
import { OfflineCacheButton } from '@/ui/PwaControls';
import { DownloadIcon, GirihBadgeIcon, UploadIcon } from '@/ui/icons';

export function ProfilePage(): JSX.Element {
  const state = progress.value;
  const m = currentMessages.value;
  const [nameInput, setNameInput] = useState(state.profile.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const completedCount = completedLessonCount.value;
  const masteredCount = masteredSkillCount.value;
  const earnedSet = new Set(state.badges);
  const skillEntries = Object.entries(state.skills);

  const handleSaveName = (e: Event) => {
    e.preventDefault();
    updateProfileName(nameInput);
    setStatusMsg('Ism saqlandi.');
  };

  const handleExport = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oyna-va-organ-zaxira-${getIsoDate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('JSON zaxira fayli yuklab olindi.');
  };

  const handleImportFile = async (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const txt = await file.text();
    const res = importProgressJson(txt);
    setStatusMsg(res.ok ? 'Taraqqiyot tiklandi.' : (res.error ?? 'Fayl xatoligi.'));
    input.value = '';
  };

  const handleLocaleChange = (nextLocale: Locale) => {
    updateSettings({ locale: nextLocale });
    void ensureLocaleAssets(nextLocale);
  };

  const handleDyslexiaChange = (enabled: boolean) => {
    updateSettings({ dyslexiaMode: enabled });
    void ensureDyslexiaFont(enabled);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <header className="space-y-1.5">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {m.profile.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--on-surface-muted)] ws-tabular">
          {completedCount} / {LESSON_SUMMARIES.length} dars · {masteredCount}{' '}
          {m.skills.ozlashtirildi.toLowerCase()} · {earnedSet.size}/{BADGES.length} nishon ·{' '}
          {Object.keys(state.projects).length} loyiha
        </p>
      </header>

      {/* Learner Name */}
      <form
        onSubmit={handleSaveName}
        className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 flex flex-wrap items-end gap-3"
      >
        <div className="flex-1 min-w-[200px]">
          <label
            htmlFor="profile-name-input"
            className="block text-sm font-bold text-[var(--on-surface)] mb-1"
          >
            {m.firstRun.nameLabel}
          </label>
          <input
            id="profile-name-input"
            type="text"
            maxLength={40}
            value={nameInput}
            onInput={(e) => setNameInput((e.target as HTMLInputElement).value)}
            placeholder={m.firstRun.namePlaceholder}
            className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-base text-[var(--on-surface)]"
          />
        </div>
        <button type="submit" className="ws-key ws-key--primary text-sm">
          Saqlash
        </button>
      </form>

      {/* Skill Mastery Overview */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">Koʻnikmalar xaritasi</h2>
        <p className="text-xs text-[var(--on-surface-muted)]">{m.skills.ruleHint}</p>
        {skillEntries.length === 0 ? (
          <p className="text-sm text-[var(--on-surface-muted)]">
            Hali birorta dars yoki oʻyin topshirigʻi boshlanmagan.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {skillEntries.map(([skillId, rec]) => (
              <div
                key={skillId}
                className="flex items-center justify-between gap-2 rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--on-surface)] truncate">{skillId}</div>
                  <div className="text-xs text-[var(--on-surface-muted)] ws-tabular">
                    Yordamsiz vazifalar: {rec.unassistedTasks.length}/2
                  </div>
                </div>
                <span
                  className={`text-xs font-bold shrink-0 ${
                    rec.status === 'ozlashtirildi'
                      ? 'text-[var(--ok-ink)]'
                      : 'text-[var(--info-ink)]'
                  }`}
                >
                  {m.skills[rec.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Badges */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
          {m.profile.badgesTitle} ({earnedSet.size}/{BADGES.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b) => {
            const earned = earnedSet.has(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-[var(--r-card)] border p-3.5 flex items-start gap-3 ${
                  earned
                    ? 'border-[var(--line-strong)] bg-[var(--surface)]'
                    : 'border-[var(--line)] bg-[var(--surface-inset)] opacity-75'
                }`}
              >
                <GirihBadgeIcon tier={b.tier} earned={earned} size={36} />
                <div>
                  <div className="text-sm font-extrabold text-[var(--on-surface)]">{b.title}</div>
                  <div className="text-xs text-[var(--on-surface-muted)]">{b.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Theme, Locale, Accessibility Settings */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{m.profile.settingsTitle}</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="setting-theme"
              className="block text-sm font-bold text-[var(--on-surface)] mb-1"
            >
              {m.profile.themeLabel}
            </label>
            <select
              id="setting-theme"
              value={state.settings.theme}
              onChange={(e) =>
                updateSettings({ theme: (e.target as HTMLSelectElement).value as ThemePreference })
              }
              className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--on-surface)]"
            >
              <option value="system">{m.profile.themeSystem}</option>
              <option value="light">{m.profile.themeLight}</option>
              <option value="dark">{m.profile.themeDark}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="setting-locale"
              className="block text-sm font-bold text-[var(--on-surface)] mb-1"
            >
              {m.profile.langLabel}
            </label>
            <select
              id="setting-locale"
              value={state.settings.locale}
              onChange={(e) =>
                handleLocaleChange((e.target as HTMLSelectElement).value as Locale)
              }
              className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3 text-sm font-semibold text-[var(--on-surface)]"
            >
              <option value="uz">Oʻzbekcha (Lotin)</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <label className="flex items-center gap-3 min-h-[44px] text-sm font-semibold text-[var(--on-surface)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.dyslexiaMode}
              onChange={(e) => handleDyslexiaChange((e.target as HTMLInputElement).checked)}
              className="w-5 h-5 accent-[var(--accent)]"
            />
            <span>{m.profile.dyslexiaLabel}</span>
          </label>

          <label className="flex items-center gap-3 min-h-[44px] text-sm font-semibold text-[var(--on-surface)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.sound}
              onChange={(e) => updateSettings({ sound: (e.target as HTMLInputElement).checked })}
              className="w-5 h-5 accent-[var(--accent)]"
            />
            <span>{m.profile.soundLabel}</span>
          </label>

          <label className="flex items-center gap-3 min-h-[44px] text-sm font-semibold text-[var(--on-surface)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.reduceMotion}
              onChange={(e) =>
                updateSettings({ reduceMotion: (e.target as HTMLInputElement).checked })
              }
              className="w-5 h-5 accent-[var(--accent)]"
            />
            <span>{m.profile.motionLabel}</span>
          </label>

          <label className="flex items-center gap-3 min-h-[44px] text-sm font-semibold text-[var(--on-surface)] cursor-pointer">
            <input
              type="checkbox"
              checked={state.settings.liteMode}
              onChange={(e) =>
                updateSettings({ liteMode: (e.target as HTMLInputElement).checked })
              }
              className="w-5 h-5 accent-[var(--accent)]"
            />
            <span>{m.profile.liteLabel}</span>
          </label>
        </div>
      </section>

      {/* Offline & Backup */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-4">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">{m.profile.offlineTitle}</h2>
        <OfflineCacheButton />

        <div className="pt-3 border-t border-[var(--line)] space-y-3">
          <h3 className="text-base font-extrabold text-[var(--on-surface)]">{m.profile.backupTitle}</h3>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleExport} className="ws-key ws-key--primary text-sm">
              <DownloadIcon size={16} />
              <span>{m.profile.exportBtn}</span>
            </button>

            <label className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm cursor-pointer">
              <UploadIcon size={16} />
              <span>{m.profile.importBtn}</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="ws-key border-[var(--warn)] text-[var(--warn-ink)] bg-[var(--surface)] text-sm"
            >
              {m.profile.resetBtn}
            </button>
          </div>
          {statusMsg && (
            <p role="status" className="text-sm font-bold text-[var(--ok-ink)]">
              {statusMsg}
            </p>
          )}
        </div>
      </section>

      {confirmReset && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="max-w-md w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--warn)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="reset-confirm-title" className="text-xl font-extrabold text-[var(--warn-ink)]">
              {m.profile.resetBtn}
            </h2>
            <p className="text-sm text-[var(--on-surface)]">{m.profile.resetConfirm}</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  resetProgress(true);
                  setConfirmReset(false);
                  setStatusMsg('Barcha taraqqiyot tozalandi.');
                }}
                className="ws-key flex-1 bg-[var(--warn)] text-white text-sm"
              >
                {m.profile.resetYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="ws-key flex-1 bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                {m.profile.resetNo}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

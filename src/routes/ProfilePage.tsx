import { useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { BADGES } from '@/engine/badges';
import { applyHtmlSurfaceAndMotion } from '@/engine/quality';
import {
  exportProgressJson,
  importProgressJson,
  levelInfo,
  progress,
  resetProgress,
  totalStars,
  updateProfileName,
  updateSettings,
} from '@/engine/store';
import { UZ } from '@/i18n/uz';
import { CheckIcon, DownloadIcon, GirihBadgeIcon, UploadIcon } from '@/ui/icons';
import { OfflineCacheButton } from '@/ui/PwaControls';

export function ProfilePage(): JSX.Element {
  const state = progress.value;
  const lvl = levelInfo.value;
  const stars = totalStars.value;
  const earnedSet = new Set(state.badges);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nameInput, setNameInput] = useState(state.profile.name);
  const [statusMsg, setStatusMsg] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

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
    a.download = 'oyna-va-organ-zaxira.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Natija JSON faylga saqlandi.');
  };

  const handleImport = async (e: Event) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importProgressJson(text);
    setStatusMsg(res.ok ? 'Natijalar muvaffaqiyatli tiklandi.' : (res.error ?? 'Xato yuz berdi.'));
    input.value = '';
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          {UZ.profile.title}
        </h1>
        <p className="text-sm font-semibold text-[var(--on-surface-muted)] ws-tabular">
          {lvl.level}-daraja · {state.xp} XP · {stars} yulduz · {earnedSet.size}/{BADGES.length} nishon
        </p>
      </header>

      {statusMsg && (
        <div role="status" className="rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--ok)] px-4 py-3 text-sm font-bold text-[var(--ok-ink)]">
          {statusMsg}
        </div>
      )}

      {/* Profile Name + Settings */}
      <div className="grid gap-4 md:grid-cols-2">
        <form
          onSubmit={handleSaveName}
          className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3"
        >
          <label htmlFor="profile-name" className="block text-sm font-bold text-[var(--on-surface)]">
            Oʻquvchi ismi (sertifikatda chiqadi)
          </label>
          <div className="flex gap-2">
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              maxLength={40}
              onInput={(e) => setNameInput((e.target as HTMLInputElement).value)}
              placeholder="Ismingiz"
              className="flex-1 min-h-[48px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-base text-[var(--on-surface)]"
            />
            <button type="submit" className="ws-key ws-key--primary text-sm">
              Saqlash
            </button>
          </div>
          <ul className="pt-2 space-y-1.5">
            {UZ.promises.map((p) => (
              <li key={p} className="flex items-center gap-2 text-xs font-semibold text-[var(--on-surface-muted)]">
                <CheckIcon size={14} />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </form>

        <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{UZ.profile.settingsTitle}</h2>

          <label className="flex items-center justify-between gap-3 min-h-[48px] cursor-pointer">
            <span className="text-sm font-semibold text-[var(--on-surface)]">{UZ.profile.soundLabel}</span>
            <input
              type="checkbox"
              checked={state.settings.sound}
              onChange={(e) => {
                updateSettings({ sound: (e.target as HTMLInputElement).checked });
              }}
              className="w-6 h-6 accent-[var(--accent)]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[48px] cursor-pointer">
            <span className="text-sm font-semibold text-[var(--on-surface)]">{UZ.profile.motionLabel}</span>
            <input
              type="checkbox"
              checked={state.settings.reduceMotion}
              onChange={(e) => {
                updateSettings({ reduceMotion: (e.target as HTMLInputElement).checked });
                applyHtmlSurfaceAndMotion();
              }}
              className="w-6 h-6 accent-[var(--accent)]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[48px] cursor-pointer">
            <span className="text-sm font-semibold text-[var(--on-surface)]">{UZ.profile.liteLabel}</span>
            <input
              type="checkbox"
              checked={state.settings.liteMode}
              onChange={(e) => {
                updateSettings({ liteMode: (e.target as HTMLInputElement).checked });
                applyHtmlSurfaceAndMotion();
              }}
              className="w-6 h-6 accent-[var(--accent)]"
            />
          </label>
        </div>
      </div>

      {/* Offline & Backup */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{UZ.profile.offlineTitle}</h2>
          <p className="text-sm text-[var(--on-surface-muted)]">
            Barcha darslar, oʻyinlar va lugʻatni brauzer xotirasiga oldindan keshlab qoʻyishingiz mumkin.
          </p>
          <OfflineCacheButton />
        </section>

        <section className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-3">
          <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{UZ.profile.backupTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={handleExport} className="ws-key ws-key--primary text-sm">
              <DownloadIcon size={16} />
              <span>{UZ.profile.exportBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
            >
              <UploadIcon size={16} />
              <span>{UZ.profile.importBtn}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="ws-key bg-[var(--surface)] text-[var(--warn-ink)] border-[var(--warn)] text-sm"
            >
              {UZ.profile.resetBtn}
            </button>
          </div>
        </section>
      </div>

      {/* 26 Badges Grid */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-[var(--on-surface)]">
          {UZ.profile.badgesTitle} ({earnedSet.size}/{BADGES.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const earned = earnedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-[var(--r-card)] border-2 p-3.5 flex items-center gap-3 ${
                  earned
                    ? 'bg-[var(--surface-raised)] border-[var(--line-strong)]'
                    : 'bg-[var(--surface-inset)] border-[var(--line)] opacity-70'
                }`}
              >
                <GirihBadgeIcon tier={badge.tier} earned={earned} size={40} />
                <div>
                  <div className="font-bold text-sm text-[var(--on-surface)]">{badge.title}</div>
                  <div className="text-xs text-[var(--on-surface-muted)]">{badge.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Extensions Roadmap Note */}
      <section className="rounded-[var(--r-panel)] bg-[var(--surface-inset)] border border-[var(--line)] p-5 space-y-1">
        <h2 className="text-base font-extrabold text-[var(--on-surface)]">{UZ.profile.extensionsTitle}</h2>
        <p className="text-sm text-[var(--on-surface-muted)]">{UZ.profile.extensionsSoon}</p>
      </section>

      {/* Confirmed Reset Modal */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="max-w-md w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--warn)] p-6 shadow-[var(--sh-3)] space-y-4">
            <h2 id="reset-confirm-title" className="text-xl font-extrabold text-[var(--on-surface)]">
              {UZ.profile.resetBtn}
            </h2>
            <p className="text-sm text-[var(--on-surface)]">{UZ.profile.resetConfirm}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="ws-key bg-[var(--surface)] text-[var(--on-surface)] text-sm"
              >
                {UZ.profile.resetNo}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress(true);
                  setConfirmResetOpen(false);
                  setStatusMsg('Barcha natijalar tozalandi.');
                }}
                className="ws-key bg-[var(--warn)] text-white border-[var(--c-coral-depth)] text-sm"
              >
                {UZ.profile.resetYes}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

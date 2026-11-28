import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { completeOnboarding } from '@/engine/store';
import { UZ } from '@/i18n/uz';
import { BrandLogo, CheckIcon, PlayIcon } from './icons';

export function FirstRunScreen(): JSX.Element {
  const [name, setName] = useState('');

  const handleStart = (e: Event) => {
    e.preventDefault();
    playSound('success');
    completeOnboarding(name);
    navigate('/oyin/robot-labirint?level=1&autostart=1');
  };

  return (
    <div className="flex items-center justify-center py-2 sm:py-6 px-2 sm:px-4">
      <div className="max-w-xl w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 sm:p-8 shadow-[var(--sh-3)]">
        <div className="flex items-center gap-3 mb-3">
          <BrandLogo size={38} />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--info-ink)]">
              IT-Akademiya · Oʻzbek tilida
            </p>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[var(--on-surface)]">
              {UZ.firstRun.title}
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[var(--on-surface)] mb-3.5 leading-relaxed">
          {UZ.firstRun.subtitle}
        </p>

        <ul className="space-y-1.5 sm:space-y-2.5 mb-4 sm:mb-6" aria-label="Akademiya tamoyillari">
          {UZ.promises.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm font-semibold text-[var(--on-surface)]">
              <span className="inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[var(--c-glaze)] text-[#06211d] shrink-0">
                <CheckIcon size={13} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={handleStart} className="space-y-3">
          <div>
            <label
              htmlFor="learner-name"
              className="block text-sm font-semibold text-[var(--on-surface)] mb-1"
            >
              {UZ.firstRun.nameLabel}
            </label>
            <input
              id="learner-name"
              type="text"
              value={name}
              maxLength={40}
              onInput={(e) => setName((e.target as HTMLInputElement).value)}
              placeholder={UZ.firstRun.namePlaceholder}
              className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-4 text-base text-[var(--on-surface)]"
            />
          </div>

          <button type="submit" className="ws-key ws-key--primary w-full text-lg py-2.5">
            <PlayIcon size={20} />
            <span>{UZ.firstRun.startCta}</span>
          </button>

          <p className="text-center text-xs font-medium text-[var(--on-surface-muted)]">
            {UZ.firstRun.skipNote}
          </p>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { navigate } from '@/engine/router';
import { playSound } from '@/engine/sound';
import { completeOnboarding } from '@/engine/store';
import { currentMessages } from '@/i18n';
import { BrandLogo, CheckIcon, PlayIcon } from './icons';
import { PlacementModal } from './PlacementModal';

export function FirstRunScreen(): JSX.Element {
  const [name, setName] = useState('');
  const [placementOpen, setPlacementOpen] = useState(false);
  const m = currentMessages.value;

  const handleStart = (e: Event) => {
    e.preventDefault();
    playSound('success');
    completeOnboarding(name);
    navigate('/oyin/robot-labirint?level=1');
  };

  return (
    <div className="flex items-center justify-center py-2 sm:py-6 px-2 sm:px-4">
      <div className="max-w-xl w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 sm:p-8 shadow-[var(--sh-3)]">
        <div className="flex items-center gap-3 mb-3">
          <BrandLogo size={38} />
          <div>
            <p className="text-xs font-bold tracking-wide text-[var(--info-ink)]">
              IT-Akademiya · 10+ yosh · Noldan boshlovchilar uchun
            </p>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[var(--on-surface)]">
              {m.firstRun.title}
            </h1>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[var(--on-surface)] mb-3.5 leading-relaxed">
          {m.firstRun.subtitle}
        </p>

        <ul className="space-y-1.5 sm:space-y-2.5 mb-4 sm:mb-6" aria-label="Akademiya tamoyillari">
          {m.promises.map((item) => (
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
              {m.firstRun.nameLabel}
            </label>
            <input
              id="learner-name"
              type="text"
              value={name}
              maxLength={40}
              onInput={(e) => setName((e.target as HTMLInputElement).value)}
              placeholder={m.firstRun.namePlaceholder}
              className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface)] px-4 text-base text-[var(--on-surface)]"
            />
          </div>

          <button type="submit" className="ws-key ws-key--primary w-full text-lg py-2.5">
            <PlayIcon size={20} />
            <span>{m.firstRun.startCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setPlacementOpen(true)}
            className="ws-key w-full text-sm bg-[var(--surface)] text-[var(--on-surface)]"
          >
            {m.firstRun.placementCta}
          </button>

          <p className="text-center text-xs font-medium text-[var(--on-surface-muted)]">
            {m.firstRun.skipNote}
          </p>
        </form>
      </div>

      <PlacementModal open={placementOpen} onClose={() => setPlacementOpen(false)} />
    </div>
  );
}

import type { JSX } from 'preact';
import { navigate } from '@/engine/router';
import { UZ } from '@/i18n/uz';

export function NotFoundPage(): JSX.Element {
  return (
    <div className="max-w-lg mx-auto py-12 text-center space-y-4">
      <p className="text-sm font-extrabold uppercase tracking-wider text-[var(--warn-ink)]">404</p>
      <h1 className="text-3xl font-extrabold text-[var(--on-surface)]">{UZ.errors.notFoundTitle}</h1>
      <p className="text-base text-[var(--on-surface-muted)]">{UZ.errors.notFoundBody}</p>
      <button type="button" onClick={() => navigate('/')} className="ws-key ws-key--primary">
        {UZ.errors.backHome}
      </button>
    </div>
  );
}

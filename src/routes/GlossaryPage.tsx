import { useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { GLOSSARY } from '@/content/glossary';
import { currentSearch } from '@/engine/router';
import { normalizeUzbekInput } from '@/i18n/apostrophe';
import { UZ } from '@/i18n/uz';

export function GlossaryPage(): JSX.Element {
  const initialQ = new URLSearchParams(currentSearch.value).get('q') ?? '';
  const [query, setQuery] = useState(initialQ);

  const items = useMemo(() => {
    const q = normalizeUzbekInput(query);
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (g) =>
        normalizeUzbekInput(g.term).includes(q) ||
        normalizeUzbekInput(g.uzTranslation).includes(q) ||
        normalizeUzbekInput(g.definition).includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--on-surface)]">
          IT atamalar lugʻati
        </h1>
        <p className="text-base text-[var(--on-surface-muted)]">
          Har bir atama qisqa oʻzbekcha izoh va misol bilan berilgan ({GLOSSARY.length} ta atama).
        </p>
      </header>

      <div className="max-w-md">
        <label htmlFor="glossary-search" className="sr-only">
          {UZ.nav.search}
        </label>
        <input
          id="glossary-search"
          type="search"
          value={query}
          onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
          placeholder="Atama kiriting (masalan, sikl yoki oʻzgaruvchi)..."
          className="w-full min-h-[48px] rounded-[var(--r-card)] border-2 border-[var(--line-strong)] bg-[var(--surface-raised)] px-4 text-base text-[var(--on-surface)]"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((entry) => (
          <article
            key={entry.id}
            className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-5 space-y-2"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[var(--on-surface)]">{entry.term}</h2>
              <span className="text-xs font-bold text-[var(--info-ink)]">{entry.uzTranslation}</span>
            </div>
            <p className="text-sm text-[var(--on-surface)]">{entry.definition}</p>
            <p className="text-xs ws-mono text-[var(--on-surface-muted)] bg-[var(--surface-inset)] rounded-lg px-3 py-2">
              {entry.example}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

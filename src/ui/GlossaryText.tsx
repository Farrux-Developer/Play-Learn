import { useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { GLOSSARY, GLOSSARY_BY_ID } from '@/content/glossary';
import type { GlossaryEntry } from '@/content/types';

interface GlossaryTextProps {
  text: string;
  termIds?: string[];
}

export function GlossaryText({ text, termIds = [] }: GlossaryTextProps): JSX.Element {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null);

  const candidateEntries: GlossaryEntry[] =
    termIds.length > 0
      ? termIds.map((id) => GLOSSARY_BY_ID.get(id)).filter((e): e is GlossaryEntry => Boolean(e))
      : GLOSSARY.slice(0, 6);

  // Match first occurrence of up to 2 terms in the text cleanly
  let parts: Array<string | { entry: GlossaryEntry; matched: string }> = [text];
  const matchedIds = new Set<string>();

  for (const entry of candidateEntries) {
    if (matchedIds.size >= 3) break;
    const escaped = entry.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(' (')[0] ?? entry.term;
    if (escaped.length < 3) continue;
    const regex = new RegExp(`(${escaped})`, 'i');

    const nextParts: typeof parts = [];
    let replacedThisTerm = false;

    for (const part of parts) {
      if (typeof part !== 'string' || replacedThisTerm) {
        nextParts.push(part);
        continue;
      }
      const match = part.match(regex);
      if (match && match.index !== undefined) {
        replacedThisTerm = true;
        matchedIds.add(entry.id);
        const before = part.slice(0, match.index);
        const matched = match[1]!;
        const after = part.slice(match.index + matched.length);
        if (before) nextParts.push(before);
        nextParts.push({ entry, matched });
        if (after) nextParts.push(after);
      } else {
        nextParts.push(part);
      }
    }
    parts = nextParts;
  }

  return (
    <div className="space-y-3">
      <p className="text-[var(--on-surface)] leading-relaxed">
        {parts.map((part, idx) =>
          typeof part === 'string' ? (
            <span key={idx}>{part}</span>
          ) : (
            <button
              key={`${part.entry.id}-${idx}`}
              type="button"
              aria-expanded={activeEntry?.id === part.entry.id}
              onClick={() => setActiveEntry((cur) => (cur?.id === part.entry.id ? null : part.entry))}
              className="inline border-b-2 border-dotted border-[var(--accent)] font-semibold text-[var(--accent)] hover:bg-[var(--surface-inset)] rounded px-1 py-0.5 cursor-pointer"
            >
              {part.matched}
            </button>
          )
        )}
      </p>

      {activeEntry && (
        <aside
          role="region"
          aria-label={activeEntry.term}
          className="rounded-[var(--r-card)] bg-[var(--surface-inset)] border border-[var(--line-strong)] p-3.5 text-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-[var(--on-surface)]">
                {activeEntry.term} — <span className="text-[var(--info-ink)]">{activeEntry.uzTranslation}</span>
              </p>
              <p className="text-[var(--on-surface)] mt-1">{activeEntry.definition}</p>
              <p className="text-[var(--on-surface-muted)] mt-1 ws-mono text-xs">{activeEntry.example}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveEntry(null)}
              aria-label="Izohni yopish"
              className="min-w-[40px] min-h-[40px] rounded-lg border border-[var(--line)] bg-[var(--surface-raised)] font-bold text-[var(--on-surface)]"
            >
              ×
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}

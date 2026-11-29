import { useEffect, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';

interface CodeEditorLazyProps {
  value: string;
  onChange: (next: string) => void;
  label?: string;
  rows?: number;
  language?: 'python' | 'html' | 'sql' | 'algo' | 'terminal';
  id?: string;
}

/**
 * Lazy-loaded CodeMirror 6 wrapper (falls back seamlessly to accessible textarea while CM hydrates).
 * Never pulled into landing initial bundle.
 */
export function CodeEditorLazy({
  value,
  onChange,
  label = 'Kod muharriri',
  rows = 7,
  language = 'python',
  id = 'lazy-code-editor',
}: CodeEditorLazyProps): JSX.Element {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<{ state: { doc: { toString: () => string } }; dispatch: (spec: unknown) => void; destroy: () => void } | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [cmReady, setCmReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let mountedView: typeof viewRef.current = null;

    async function mountCm() {
      if (!hostRef.current) return;
      const [{ EditorState }, { EditorView, keymap, lineNumbers }, { indentWithTab }] =
        await Promise.all([
          import('@codemirror/state'),
          import('@codemirror/view'),
          import('@codemirror/commands'),
        ]);
      const langExt =
        language === 'python' ? [(await import('@codemirror/lang-python')).python()] : [];

      if (cancelled || !hostRef.current) return;

      const theme = EditorView.theme({
        '&': {
          backgroundColor: 'var(--c-blueprint-deep)',
          color: '#EAF2FF',
          borderRadius: '14px',
          border: '2px solid var(--line-strong)',
          fontFamily: 'var(--font-mono)',
          fontSize: '14px',
        },
        '.cm-content': {
          padding: '10px 8px',
          minHeight: `${Math.max(120, rows * 22)}px`,
        },
        '.cm-gutters': {
          backgroundColor: 'var(--c-blueprint)',
          color: '#9BB5DC',
          borderRight: '1px solid rgba(234,242,255,0.16)',
        },
        '&.cm-focused': {
          outline: '3px solid var(--reward)',
          outlineOffset: '2px',
        },
      });

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          keymap.of([indentWithTab]),
          theme,
          ...langExt,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
        ],
      });

      mountedView = new EditorView({ state, parent: hostRef.current }) as unknown as typeof viewRef.current;
      viewRef.current = mountedView;
      setCmReady(true);
    }

    void mountCm();

    return () => {
      cancelled = true;
      if (mountedView) mountedView.destroy();
      viewRef.current = null;
    };
  }, [language, rows]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-bold text-[var(--on-surface-muted)]">
        {label}
      </label>
      <div ref={hostRef} aria-label={label} />
      {!cmReady && (
        <textarea
          id={id}
          value={value}
          rows={rows}
          spellcheck={false}
          onInput={(e) => onChange((e.target as HTMLTextAreaElement).value)}
          className="w-full rounded-[var(--r-card)] bg-[var(--c-blueprint-deep)] text-[#EAF2FF] border-2 border-[var(--line-strong)] p-3 ws-mono text-sm leading-relaxed"
        />
      )}
    </div>
  );
}

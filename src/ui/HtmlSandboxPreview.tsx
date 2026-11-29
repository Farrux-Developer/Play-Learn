import type { JSX } from 'preact';

interface HtmlSandboxPreviewProps {
  html: string;
  css?: string;
  title?: string;
  height?: number;
}

/**
 * Isolated HTML/CSS preview inside <iframe sandbox=""> with zero script execution or parent DOM access.
 */
export function HtmlSandboxPreview({
  html,
  css = '',
  title = 'Veb sahifa namunasi',
  height = 220,
}: HtmlSandboxPreviewProps): JSX.Element {
  const safeHtml = html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  const safeCss = css.replace(/<\/style/gi, '');
  const srcDoc = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;margin:14px;color:#0f1a33;background:#ffffff;}${safeCss}</style></head><body>${safeHtml}</body></html>`;

  return (
    <div className="rounded-[var(--r-card)] border-2 border-[var(--line-strong)] overflow-hidden bg-white">
      <div className="px-3 py-1.5 bg-[var(--surface-inset)] border-b border-[var(--line)] text-xs font-bold text-[var(--on-surface-muted)]">
        {title} (sandbox)
      </div>
      <iframe
        title={title}
        sandbox=""
        srcDoc={srcDoc}
        style={{ width: '100%', height: `${height}px`, border: '0', display: 'block', background: '#fff' }}
      />
    </div>
  );
}

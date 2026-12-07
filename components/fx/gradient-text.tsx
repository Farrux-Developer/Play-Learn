import type { ReactNode } from "react";

// The accent on a message's key words: `t.rich("lead", { accent })` paints what the message marks
// with <accent>…</accent> in the accent's gradient. Every stop of it reads at 4.5:1 on the page
// (tests/app/theme-contrast.test.ts).
export function accent(chunks: ReactNode) {
  return <span className="text-gradient">{chunks}</span>;
}

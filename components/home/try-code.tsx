"use client";

import { useDeferredValue, useId, useState } from "react";
import { cardVariants } from "@/components/card";
import { cn } from "@/lib/utils";

// The first taste of the site, before any sign-up or choice: a few lines of real HTML and CSS,
// and the page they make, redrawn as the visitor types. The frame is sandboxed without scripts,
// as the lessons' checks are (lib/checks/web.ts), so whatever is typed cannot reach the page.
function starter(greeting: string): string {
  return [
    `<h1 style="color: #5ab7ff">${greeting}</h1>`,
    `<button style="background: #ff7a59; border: 0; border-radius: 99px; padding: 10px 20px">`,
    `  OK`,
    `</button>`,
  ].join("\n");
}

const frameStyle =
  "<style>body{font-family:system-ui,sans-serif;margin:16px;color:#1a1d2e;background:#fff}</style>";
const noScripts = "";

// The page hands its words over (Hero is not among the messages a browser gets).
export function TryCode({
  greeting,
  codeLabel,
  resultLabel,
}: {
  greeting: string;
  codeLabel: string;
  resultLabel: string;
}) {
  const [source, setSource] = useState(() => starter(greeting));
  const shown = useDeferredValue(source);
  const editorId = useId();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div
        className={cn(
          cardVariants({ surface: "scrim", padding: "none" }),
          "dark flex flex-col overflow-hidden",
        )}
      >
        <label htmlFor={editorId} className="border-b px-4 py-2.5 text-label text-muted-foreground">
          {codeLabel}
        </label>
        <textarea
          id={editorId}
          value={source}
          spellCheck={false}
          onChange={(event) => {
            setSource(event.target.value);
          }}
          className="min-h-56 flex-1 resize-none bg-transparent p-4 font-mono text-base leading-7 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:text-sm"
        />
      </div>
      <div
        className={cn(
          cardVariants({ surface: "solid", padding: "none" }),
          "flex flex-col overflow-hidden",
        )}
      >
        <p className="border-b px-4 py-2.5 text-label text-muted-foreground">{resultLabel}</p>
        <iframe
          title={resultLabel}
          sandbox={noScripts}
          srcDoc={frameStyle + shown}
          className="min-h-56 w-full flex-1 bg-white"
        />
      </div>
    </div>
  );
}

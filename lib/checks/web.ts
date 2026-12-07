// HTML and CSS tasks. A Web Worker has no layout engine, so the learner's page is placed in a
// hidden iframe that may not run scripts, and the page measures the elements and styles in it.

import type { WebCheck, WebSource } from "@/content/schema";
import { normalizeText } from "@/lib/checks/answers";
import { type SandboxMessages, fill } from "@/lib/sandbox/messages";
import {
  type CheckOutcome,
  type CheckResult,
  failedOutcome,
  outcomeOf,
} from "@/lib/sandbox/outcome";

// The width of the page when a check does not name one.
const DEFAULT_WIDTH = 900;
const LOAD_LIMIT_MS = 10_000;

// No scripts, no requests except for pictures.
const policy = "default-src 'none'; style-src 'unsafe-inline'; img-src * data:; font-src data:";

// Marked, so that checks can take these out again and only see what the learner wrote.
const headStart =
  '<meta charset="utf-8" data-sandbox>' +
  '<meta name="viewport" content="width=device-width, initial-scale=1" data-sandbox>' +
  `<meta http-equiv="Content-Security-Policy" content="${policy}" data-sandbox>`;

export function buildWebDocument({ html, css }: WebSource): string {
  // "</style" inside the styles would end the element early.
  const style = `<style>${css.replace(/<\/(style)/gi, "<\\/$1")}</style>`;
  if (!/<!doctype|<html[\s>]/i.test(html)) {
    return `<!doctype html><html><head>${headStart}${style}</head><body>${html}</body></html>`;
  }
  // The learner wrote a whole document: put ours into its head, adding one if there is none.
  const withHead = /<head[\s>]/i.test(html)
    ? html
    : html.replace(/(<html[^>]*>|<!doctype[^>]*>)(?![\s\S]*<html[\s>])/i, "$1<head></head>");
  const opened = withHead.replace(/<head(\s[^>]*)?>/i, (head) => `${head}${headStart}`);

  return /<\/head>/i.test(opened)
    ? opened.replace(/<\/head>/i, (end) => `${style}${end}`)
    : opened.replace(headStart, () => `${headStart}${style}`);
}

export type Page = {
  frame: HTMLIFrameElement;
  document: Document;
  window: Window;
};

function computedValue({ window }: Page, element: Element, property: string): string {
  return window.getComputedStyle(element).getPropertyValue(property).trim();
}

// How the browser reports `value` once it is applied, e.g. "red" becomes "rgb(255, 0, 0)".
function asComputed(page: Page, property: string, value: string): string {
  const probe = page.document.createElement("div");
  // A border has no width until it has a style, which would make every width read as 0px.
  probe.style.setProperty("border-style", "solid");
  probe.style.setProperty(property, value);
  page.document.body.append(probe);
  const computed = computedValue(page, probe, property);
  probe.remove();

  return computed;
}

export function startsWithDoctype(html: string): boolean {
  // Spaces and comments may come first.
  return /^(\s|<!--[\s\S]*?-->)*<!doctype\s+html\s*>/i.test(html);
}

type ElementCheck = Exclude<WebCheck, { type: "doctype" }>;

// Returns what is wrong, or nothing when the check passes.
function problemWith(
  page: Page,
  check: ElementCheck,
  messages: SandboxMessages,
): string | undefined {
  const elements = [...page.document.querySelectorAll(check.selector)];
  const { selector } = check;

  if (check.type === "element") {
    if (check.count !== undefined) {
      return elements.length === check.count
        ? undefined
        : fill(messages.webCount, { selector, count: check.count, actual: elements.length });
    }
    const min = check.min ?? 1;
    if (elements.length >= min) return undefined;

    return min === 1
      ? fill(messages.webMissing, { selector })
      : fill(messages.webAtLeast, { selector, min, actual: elements.length });
  }
  if (elements.length === 0) return fill(messages.webMissing, { selector });

  switch (check.type) {
    case "text": {
      const wanted = normalizeText(check.includes);

      return elements.some((element) => normalizeText(element.textContent).includes(wanted))
        ? undefined
        : fill(messages.webText, { selector, text: check.includes });
    }
    case "attribute": {
      for (const element of elements) {
        const value = element.getAttribute(check.name);
        if (value === null) return fill(messages.webNoAttribute, { selector, name: check.name });
        if (check.value === undefined ? value.trim() === "" : value !== check.value) {
          return check.value === undefined
            ? fill(messages.webEmptyAttribute, { selector, name: check.name })
            : fill(messages.webAttribute, {
                selector,
                name: check.name,
                value: check.value,
                actual: value,
              });
        }
      }

      return undefined;
    }
    case "style": {
      const wanted = asComputed(page, check.property, check.value).toLowerCase();
      for (const element of elements) {
        const actual = computedValue(page, element, check.property);
        if (actual.toLowerCase() !== wanted) {
          return fill(messages.webStyle, {
            selector,
            property: check.property,
            value: check.value,
            actual: actual || messages.webNotSet,
          });
        }
      }

      return undefined;
    }
    case "columns": {
      for (const element of elements) {
        const display = computedValue(page, element, "display");
        const tracks = computedValue(page, element, "grid-template-columns");
        const count =
          display.includes("grid") && tracks !== "none" ? tracks.split(/\s+/).length : 0;
        if (count !== check.count) {
          return fill(messages.webColumns, { selector, count: check.count, actual: count });
        }
      }

      return undefined;
    }
  }
}

// Places the learner's page in a hidden iframe that may not run scripts, and waits for it to
// load. Undefined when the browser gives no document to measure. `close` removes the frame.
export async function openWebFrame(
  source: WebSource,
  width = DEFAULT_WIDTH,
): Promise<{ page: Page; close: () => void } | undefined> {
  const frame = document.createElement("iframe");
  // Same origin, so the page can be measured; never scripts.
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${String(width)}px;height:600px;border:0;visibility:hidden`;
  const loaded = new Promise<boolean>((resolve) => {
    frame.addEventListener(
      "load",
      () => {
        resolve(true);
      },
      { once: true },
    );
    // A picture that never arrives must not hold the check back.
    setTimeout(() => {
      resolve(false);
    }, LOAD_LIMIT_MS);
  });
  frame.srcdoc = buildWebDocument(source);
  document.body.append(frame);
  const close = () => {
    frame.remove();
  };
  await loaded;
  const { contentDocument, contentWindow } = frame;
  if (!contentDocument || !contentWindow) {
    close();
    return undefined;
  }
  // The policy stays in force after its element is gone.
  for (const added of contentDocument.querySelectorAll("[data-sandbox]")) added.remove();

  return { page: { frame, document: contentDocument, window: contentWindow }, close };
}

export async function checkWebTask(
  source: WebSource,
  checks: readonly WebCheck[],
  // The words of failed checks, in the learner's language.
  messages: SandboxMessages,
): Promise<CheckOutcome> {
  const opened = await openWebFrame(source);
  if (!opened) return failedOutcome(messages.webNoPage);
  const { page } = opened;
  try {
    const results = checks.map((check): CheckResult => {
      let message: string | undefined;
      if (check.type === "doctype") {
        message = startsWithDoctype(source.html)
          ? undefined
          : fill(messages.webDoctype, { doctype: "<!DOCTYPE html>" });
      } else {
        const width = "width" in check ? check.width : undefined;
        page.frame.style.width = `${String(width ?? DEFAULT_WIDTH)}px`;
        message = problemWith(page, check, messages);
      }

      return { name: check.label, passed: message === undefined, message };
    });

    return outcomeOf(results);
  } finally {
    opened.close();
  }
}

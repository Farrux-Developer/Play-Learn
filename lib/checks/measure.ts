// What a level's scene reads from the learner's page: where its elements are, how big, and in
// which colour. Like the checks, it renders the page in a hidden iframe without scripts, so it
// runs in the browser only.

import type { WebSource } from "@/content/schema";
import { openWebFrame } from "@/lib/checks/web";

// CSS pixels, from the frame's document. `borderRadius` is the top-left radius; `text` is the
// element's text, trimmed and cut to 40 characters.
export type MeasuredBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  backgroundColor: string;
  borderRadius: number;
  text: string;
};

const MAX_TEXT = 40;

export async function measureWebSource(
  source: WebSource,
  selectors: readonly string[],
): Promise<Record<string, MeasuredBox[]>> {
  const opened = await openWebFrame(source);
  if (!opened) return Object.fromEntries(selectors.map((selector) => [selector, []]));
  const { document, window } = opened.page;
  try {
    return Object.fromEntries(
      selectors.map((selector) => {
        let elements: Element[];
        try {
          elements = [...document.querySelectorAll(selector)];
        } catch {
          elements = [];
        }

        return [
          selector,
          elements.map((element): MeasuredBox => {
            const box = element.getBoundingClientRect();
            const style = window.getComputedStyle(element);

            return {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
              backgroundColor: style.backgroundColor,
              borderRadius: Number.parseFloat(style.borderTopLeftRadius) || 0,
              text: element.textContent.trim().slice(0, MAX_TEXT),
            };
          }),
        ];
      }),
    );
  } finally {
    opened.close();
  }
}

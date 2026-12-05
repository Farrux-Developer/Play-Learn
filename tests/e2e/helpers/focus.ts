import type { Locator, Page } from "@playwright/test";

export type FocusStop = {
  // A short description of the focused element, for messages.
  element: string;
  // The contrast of its focus indicator with what surrounds it; 0 when it has none.
  contrast: number;
};

type Measured = FocusStop & { key: string; frame: boolean };

// Runs in the page. Measures the focus indicator of the focused element: a solid outline at least
// 2px wide, or else the first visible layer of its box-shadow. The browser's own `auto` outline
// does not count.
async function measureFocus(): Promise<Measured | null> {
  const element = document.activeElement;
  if (!(element instanceof HTMLElement) || element === document.body) return null;

  // An indicator that fades in (the buttons' ring has a transition) is measured once it has, as a
  // person sees it; an endless animation gets a second.
  const settled = Promise.all(
    element.getAnimations().map((animation) => animation.finished.catch(() => undefined)),
  );
  await Promise.race([settled, new Promise((resolve) => setTimeout(resolve, 1000))]);

  // Paints CSS colors over each other on one pixel and reads back red, green, blue and alpha. A
  // color the canvas cannot parse paints nothing.
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("The page has no 2D canvas.");
  const paint = (...colors: string[]): number[] => {
    context.clearRect(0, 0, 1, 1);
    for (const color of colors) {
      context.fillStyle = "transparent";
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    }
    return [...context.getImageData(0, 0, 1, 1).data];
  };
  const luminance = ([red = 0, green = 0, blue = 0]: number[]): number => {
    const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const style = getComputedStyle(element);
  let indicator: string | undefined;
  if (style.outlineStyle === "solid" && Number.parseFloat(style.outlineWidth) >= 2) {
    indicator = style.outlineColor;
  } else if (style.boxShadow !== "none") {
    // Tailwind stacks several shadows, most of them empty: take the first one that shows.
    for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
      const match = /^\s*([a-z-]+\([^)]*\)|#[\da-f]+|[a-z]+)((?:\s+-?[\d.]+px){2,4})/i.exec(layer);
      if (!match) continue;
      const [, color = "", lengths = ""] = match;
      const [, , blur = 0, spread = 0] = lengths.trim().split(/\s+/).map(Number.parseFloat);
      const [, , , alpha = 0] = paint(color);
      if ((blur > 0 || spread > 0) && alpha > 0) {
        indicator = color;
        break;
      }
    }
  }

  let contrast = 0;
  if (indicator !== undefined) {
    // The indicator is drawn around the element, over its surroundings: the backgrounds of its
    // ancestors, from the nearest opaque one up, or else the page's --background.
    const backdrop: string[] = [];
    for (let node = element.parentElement; node; node = node.parentElement) {
      const color = getComputedStyle(node).backgroundColor;
      const [, , , alpha = 0] = paint(color);
      if (alpha === 0) continue;
      backdrop.unshift(color);
      if (alpha === 255) break;
    }
    const [, , , baseAlpha = 0] = paint(...backdrop);
    if (baseAlpha < 255) {
      backdrop.unshift(
        getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
      );
    }
    const surface = luminance(paint(...backdrop));
    const ring = luminance(paint(...backdrop, indicator));
    contrast = (Math.max(surface, ring) + 0.05) / (Math.min(surface, ring) + 0.05);
  }

  const key = (element.dataset.tabWalk ??= String(
    document.querySelectorAll("[data-tab-walk]").length,
  ));
  const labels =
    element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement
      ? Array.from(element.labels ?? [], (label) => label.innerText).join(" ")
      : "";
  const name =
    element.getAttribute("aria-label") ??
    element.getAttribute("title") ??
    (labels || element.innerText);

  return {
    key,
    frame: element instanceof HTMLIFrameElement,
    element: `${element.tagName.toLowerCase()} "${name.trim().slice(0, 40)}"`,
    contrast,
  };
}

// Presses Tab until `target` has focus, unless it has already. In the code editor Tab indents, so
// Escape comes first there, as a learner would press it.
export async function tabTo(page: Page, target: Locator, maxPresses = 300): Promise<void> {
  let presses = 0;
  while (!(await target.evaluate((element) => element === document.activeElement))) {
    if (presses === maxPresses) {
      throw new Error(`Tab did not reach its target within ${maxPresses} presses.`);
    }
    if (await page.evaluate(() => document.activeElement instanceof HTMLTextAreaElement)) {
      await page.keyboard.press("Escape");
    }
    await page.keyboard.press("Tab");
    presses += 1;
  }
}

// The element that has focus now, with its focus indicator measured; null when nothing has focus.
export async function focusedStop(page: Page): Promise<FocusStop | null> {
  const stop = await page.evaluate(measureFocus);

  return stop === null ? null : { element: stop.element, contrast: stop.contrast };
}

// Walks the page with Tab, from the top until focus comes back to the first stop, and measures the
// focus indicator of every stop. In the code editor Tab indents, so the walk presses Escape first,
// as a learner would. Throws when focus never comes back around, or stays where it was: a keyboard
// trap. Inside a preview frame focus moves where the page cannot see it, so a few presses in a row
// on the same frame do not count as staying.
export async function tabWalk(page: Page, maxPresses = 400): Promise<FocusStop[]> {
  const stops: FocusStop[] = [];
  let first: string | undefined;
  let previous: string | undefined;
  let insideFrame = 0;

  for (let press = 0; press < maxPresses; press += 1) {
    if (await page.evaluate(() => document.activeElement instanceof HTMLTextAreaElement)) {
      await page.keyboard.press("Escape");
    }
    await page.keyboard.press("Tab");

    const stop = await page.evaluate(measureFocus);
    if (stop === null) continue;
    if (stop.key === first) return stops;
    if (stop.key === previous) {
      if (stop.frame && insideFrame < 20) {
        insideFrame += 1;
        continue;
      }
      throw new Error(`Tab did not come back around: focus stayed on ${stop.element}.`);
    }

    insideFrame = 0;
    first ??= stop.key;
    previous = stop.key;
    stops.push({ element: stop.element, contrast: stop.contrast });
  }

  throw new Error(`Tab did not come back around within ${maxPresses} presses.`);
}

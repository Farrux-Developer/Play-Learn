// Renders the plot in a hidden frame and measures it. The frame may not run scripts; same origin,
// so that the page can read it. Browser only.

import { besiege } from "@/lib/games/city/chaos";
import { type CitySource, PLOT_HEIGHT, plotDocument } from "@/lib/games/city/plot";
import { type Rule, selectorsOf, viewOf, viewsOf } from "@/lib/games/city/rules";
import { type CitySnapshot, snapshotPlot } from "@/lib/games/city/snapshot";

const LOAD_LIMIT_MS = 5000;

// The plot at one width, under one level of the Chaos Troll's attacks.
async function measurePlot(
  plain: CitySource,
  key: string,
  selectors: readonly string[],
): Promise<CitySnapshot> {
  const { width, attack } = viewOf(key);
  const besieged = besiege(plain, attack);
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${String(attack > 0 ? besieged.width : width)}px;height:${String(PLOT_HEIGHT)}px;border:0;visibility:hidden`;
  const loaded = new Promise<void>((resolve) => {
    frame.addEventListener(
      "load",
      () => {
        resolve();
      },
      { once: true },
    );
    setTimeout(resolve, LOAD_LIMIT_MS);
  });
  frame.srcdoc = plotDocument(besieged.source, { before: besieged.before });
  document.body.append(frame);
  try {
    await loaded;
    const frameDocument = frame.contentDocument;

    return frameDocument
      ? snapshotPlot(frameDocument, selectors)
      : { width: 0, height: 0, nodes: [], selected: {} };
  } finally {
    frame.remove();
  }
}

// The plot in every view the rules need, and in `shown`, the view on screen. `extra` names more
// selectors to record, such as what the learner can click.
export async function measureForRules(
  source: CitySource,
  rules: readonly Rule[],
  shown: string,
  extra: readonly string[] = [],
): Promise<Map<string, CitySnapshot>> {
  const selectors = [...new Set([...selectorsOf(rules), ...extra])];
  const keys = [...new Set([shown, ...viewsOf(rules)])];
  const snapshots = await Promise.all(keys.map((key) => measurePlot(source, key, selectors)));

  return new Map(keys.map((key, index) => [key, snapshots[index]]));
}

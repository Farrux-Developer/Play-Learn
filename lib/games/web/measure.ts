// Renders a world in a hidden frame of its own size and measures it. The frame may not run
// scripts; same origin, so that the page can read it. Browser only.

import type { WebSource } from "@/content/schema";
import type { Piece } from "@/lib/games/web/compare";
import { snapshotWorld } from "@/lib/games/web/snapshot";
import { WORLD_HEIGHT, WORLD_WIDTH, worldDocument } from "@/lib/games/web/world";

const LOAD_LIMIT_MS = 5000;
// A frame measured as it loads shows where things end up: nothing eases in.
const still = "#world *{transition:none!important;animation:none!important}";

export async function measureWorld(source: WebSource): Promise<Piece[]> {
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${String(WORLD_WIDTH)}px;height:${String(WORLD_HEIGHT)}px;border:0;visibility:hidden`;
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
  frame.srcdoc = worldDocument(source, still);
  document.body.append(frame);
  try {
    await loaded;
    const frameDocument = frame.contentDocument;

    return frameDocument ? snapshotWorld(frameDocument) : [];
  } finally {
    frame.remove();
  }
}

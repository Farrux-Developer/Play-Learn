import type { FloorDraft } from "@/content/warehouse-schema";
import type { Basket } from "@/lib/games/forest/source";
import { withValue } from "@/lib/games/warehouse/draft";

// Only manipulate empty, recognised blocks. A hand-written document belongs to its author.
const blocks = ["header", "main", "footer"] as const;
export function foundations(source: string) {
  const tags = Array.from(source.matchAll(/<(header|main|footer)>\s*<\/\1>/g), (match) => match[1]);
  const simple =
    source.replace(/<(header|main|footer)>\s*<\/\1>/g, "").trim() === "" &&
    new Set(tags).size === tags.length &&
    tags[0] === "header";
  if (!simple) return;
  const ordered = blocks.filter((block) => tags.includes(block));
  const missing = blocks.find((block) => !tags.includes(block));
  const repair = ordered.join() !== tags.join();
  const insert = (block: string) =>
    blocks
      .filter((key) => tags.includes(key) || block === key)
      .map((key) => `<${key}></${key}>\n`)
      .join("");
  return { tags, missing, repair, insert };
}

// A correction gets priority over new examples, including after loading a saved draft.
export function baskets(labels: readonly Basket[], target: readonly (0 | 1)[], selected: number) {
  const wrong = labels.findIndex((v, i) => v !== null && v !== target[i]);
  const open = labels.indexOf(null);
  const current = wrong >= 0 ? wrong : labels[selected] === null ? selected : open;
  const count = labels.filter((value, i) => value === target[i]).length;
  function place(basket: 0 | 1) {
    const next = labels.map((v, i) => (i === current ? basket : v));
    const nextOpen = next.indexOf(null);
    const nextError = next.findIndex((v, i) => v !== null && v !== target[i]);
    return {
      labels: next,
      selected: nextError >= 0 ? nextError : nextOpen >= 0 ? nextOpen : Math.max(0, current),
    };
  }
  return { current, count, place, correcting: wrong >= 0 };
}

export function gateProgress(draft: FloorDraft) {
  const gate = draft.pieces.some((p) => p.pad === "gate" && p.kind === "gate");
  const values = draft.values?.gate;
  const routes = values?.routes ?? [];
  const route = routes.at(0);
  const connected =
    gate &&
    routes.length === 1 &&
    route?.method === "GET" &&
    route.path === "/users" &&
    route.to === "users";
  return {
    gate,
    connected,
    wrongRoute: route?.path === "/orders",
    route: (path: string) =>
      withValue(draft, "gate", "routes", [{ method: "GET", path, to: "users" }]),
  };
}

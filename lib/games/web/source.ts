// What a stage of World Builder makes of the learner's draft: the page to render and measure.
// Pure, so Node tests it.

import type { BlocksStage, WebStage } from "@/content/games/web";
import type { WebSource } from "@/content/schema";
import type { Placement } from "@/content/world-schema";
import { blocksHtml } from "@/lib/games/web/world";
import { settleDepths } from "@/lib/world/blocks";

// The saved arrangement, if it still names blocks of the stage, each once.
export function parseArrangement(text: string | undefined, stage: BlocksStage): Placement[] {
  if (text === undefined) return [];
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return [];
    const known = new Set(stage.blocks.map((block) => block.id));
    const seen = new Set<string>();
    const placements = value.filter((item: unknown): item is Placement => {
      if (typeof item !== "object" || item === null) return false;
      const { block, depth } = item as Partial<Placement>;
      if (typeof block !== "string" || !known.has(block) || seen.has(block)) return false;
      seen.add(block);

      return Number.isInteger(depth);
    });

    return settleDepths(placements);
  } catch {
    return [];
  }
}

// The saved page of a stage where both parts are edited.
export function parsePage(text: string | undefined, starter: WebSource): WebSource {
  if (text === undefined) return starter;
  try {
    const value = JSON.parse(text) as Partial<WebSource> | null;

    return {
      html: typeof value?.html === "string" ? value.html : starter.html,
      css: typeof value?.css === "string" ? value.css : starter.css,
    };
  } catch {
    return starter;
  }
}

export function stageSource(stage: WebStage, draft: string | undefined): WebSource {
  switch (stage.kind) {
    case "blocks":
      return { html: blocksHtml(parseArrangement(draft, stage), stage.blocks), css: stage.css };
    case "css":
      return { html: stage.html, css: draft ?? stage.starter };
    case "page":
      return parsePage(draft, stage.starter);
  }
}

export function solutionSource(stage: WebStage): WebSource {
  switch (stage.kind) {
    case "blocks":
      return { html: blocksHtml(stage.solution, stage.blocks), css: stage.css };
    case "css":
      return { html: stage.html, css: stage.solution };
    case "page":
      return stage.solution;
  }
}

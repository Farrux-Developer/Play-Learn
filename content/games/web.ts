// World Builder, the game of the Web island: what each stage starts from and what it must become.
// The same in every language; the words are in content/<language>/games/web.ts. The world is 480
// by 270 CSS pixels (lib/games/web/world.ts): the chasm runs from x 148 to 332, the shores' top
// is at y 166.

import type { WebSource } from "@/content/schema";
import type { Placement } from "@/content/world-schema";

// Pictures are named, never fetched: the world draws them from their class.
const plank = '<img class="plank" src="plank.svg" alt="">';

type StageBase = {
  // Lines of the solution that no hint may contain (tests/content/games.test.ts).
  keyLines: readonly string[];
};

// Tags put on the page and nested, with the CSS fixed.
export type BlocksStage = StageBase & {
  kind: "blocks";
  // In the order the tray shows them; `html` is the opening tag the learner sees.
  blocks: readonly { id: string; html: string }[];
  css: string;
  solution: readonly Placement[];
};

// The CSS written by the learner, with the HTML fixed.
export type CssStage = StageBase & {
  kind: "css";
  html: string;
  starter: string;
  solution: string;
};

// A whole page to repair, HTML and CSS, against the clock.
export type PageStage = StageBase & {
  kind: "page";
  starter: WebSource;
  solution: WebSource;
  // In seconds.
  timeLimit: number;
};

export type WebStage = BlocksStage | CssStage | PageStage;

const bridgeHtml = `<div class="bridge">
  ${plank}
  ${plank}
  ${plank}
  ${plank}
</div>`;

const bridgeCss = `.bridge {
  position: absolute;
  left: 148px;
  top: 150px;
  display: flex;
  gap: 8px;
}

.plank {
  width: 40px;
  height: 16px;
}`;

const islandCss = (colour: string) => `.island {
  position: absolute;
  left: 332px;
  top: 154px;
  width: 148px;
  height: 12px;
  background-color: ${colour};
}`;

const platformCss = (position: string) => `.platform {
  position: ${position};
  left: 376px;
  top: 110px;
  width: 72px;
  height: 16px;
  background-color: #8d6e63;
}`;

const leverCss = (top: number) => `.lever {
  position: absolute;
  left: 424px;
  top: ${String(top)}px;
  width: 16px;
  height: 40px;
}`;

export const webStages: readonly [BlocksStage, CssStage, CssStage, PageStage] = [
  {
    kind: "blocks",
    blocks: [
      { id: "plank-1", html: '<img class="plank">' },
      { id: "bridge", html: '<div class="bridge">' },
      { id: "plank-2", html: '<img class="plank">' },
      { id: "lever", html: '<button class="lever">' },
      { id: "plank-3", html: '<img class="plank">' },
      { id: "plank-4", html: '<img class="plank">' },
    ],
    css: `${bridgeCss}\n\n${leverCss(126)}`,
    solution: [
      { block: "bridge", depth: 0 },
      { block: "plank-1", depth: 1 },
      { block: "plank-2", depth: 1 },
      { block: "plank-3", depth: 1 },
      { block: "plank-4", depth: 1 },
      { block: "lever", depth: 0 },
    ],
    keyLines: [],
  },
  {
    kind: "css",
    html: `<div class="island"></div>\n${bridgeHtml}`,
    starter: `.bridge {
  position: absolute;
  left: 148px;
  top: 150px;
}

.plank {
  width: 40px;
  height: 16px;
}

${islandCss("gray")}`,
    solution: `${bridgeCss}\n\n${islandCss("#4caf50")}`,
    keyLines: ["display: flex", "gap: 8px", "background-color: #4caf50"],
  },
  {
    kind: "css",
    html: `${bridgeHtml}\n<div class="platform"></div>`,
    starter: `${bridgeCss}

.platform {
  width: 72px;
  height: 16px;
  background-color: #8d6e63;
}`,
    solution: `${bridgeCss}\n\n${platformCss("absolute")}`,
    keyLines: ["left: 376px", "top: 110px"],
  },
  {
    kind: "page",
    starter: {
      html: `<div class="island"></div>
<div class="bridge">
  ${plank}
  ${plank}
  ${plank}
</div>
${plank}
<div class="platform"></div>
<button class="lever"></button>`,
      css: `${bridgeCss.replace("display: flex", "dispaly: flex")}

${islandCss("#4caf50")}

${platformCss("relative")}

${leverCss(70)}`,
    },
    solution: {
      html: `<div class="island"></div>\n${bridgeHtml}\n<div class="platform"></div>\n<button class="lever"></button>`,
      css: `${bridgeCss}\n\n${islandCss("#4caf50")}\n\n${platformCss("absolute")}\n\n${leverCss(70)}`,
    },
    timeLimit: 120,
    // `position: absolute` is in the starter too, on the pieces that stand where they should.
    keyLines: ["display: flex"],
  },
];

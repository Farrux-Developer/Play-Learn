// The world of World Builder as a web page: what the learner's HTML and CSS become in the frame
// the scene shows and the checks measure. Pure strings, so Node tests it.
//
// The world is 480 by 270 CSS pixels and holds no text, so no font can change a box in it. Its
// pictures are drawn from their class by CSS and never fetched: every `src` points nowhere, and
// the frame's policy refuses any request but `data:`.

import type { WebSource } from "@/content/schema";
import type { Placement } from "@/content/world-schema";

export const WORLD_WIDTH = 480;
export const WORLD_HEIGHT = 270;

const policy = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";

// One transparent pixel: what every picture's `src` becomes.
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const svg = (body: string, width: number, height: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${String(width)} ${String(height)}' preserveAspectRatio='none'>${body}</svg>`,
  )}")`;

// A plank of wood with its grain, and a lever on its post: the same by day and by night.
const plankPicture = svg(
  "<rect width='40' height='16' rx='2' fill='#a1662f'/><rect y='12' width='40' height='4' fill='#7a4a1f'/><path d='M4 5h14M22 8h14' stroke='#c58a4a' stroke-width='1.5'/>",
  40,
  16,
);
const leverPicture = svg(
  "<rect x='6' y='10' width='4' height='30' fill='#5b6472'/><circle cx='8' cy='8' r='7' fill='#ef4444'/><circle cx='6' cy='6' r='2' fill='#fca5a5'/>",
  16,
  40,
);

// Before the learner's CSS, so that it wins every tie. Looks only: no rule here sets a box, but
// for the reset of what browsers give pictures and buttons, which the learner never sees.
const baseCss = `html,body{margin:0;width:${String(WORLD_WIDTH)}px;height:${String(WORLD_HEIGHT)}px;overflow:hidden;background:transparent}
#world{position:relative;width:${String(WORLD_WIDTH)}px;height:${String(WORLD_HEIGHT)}px}
img{display:block;border:0}
button{all:unset;display:block;box-sizing:border-box}
.plank{background:${plankPicture} center/100% 100% no-repeat}
.lever{background:${leverPicture} center/100% 100% no-repeat}
#world *{transition:left .4s,top .4s,width .4s,height .4s,transform .4s,background-color .4s}
@media (prefers-reduced-motion: reduce){#world *{transition:none}}`;

// The sketch: the same page, drawn as dashed outlines with a faint fill. Outlines and opacity
// change no box and no computed colour, so the sketch can also be measured as the target.
export function sketchCss(colour: string): string {
  return `#world *{outline:2px dashed ${colour};outline-offset:-2px;opacity:.5;transition:none}#world .plank,#world .lever{background-image:none}`;
}

// Every `src` of a picture points nowhere: the world draws pictures from their class.
export function silencePictures(html: string): string {
  return html.replace(
    /(<img\b[^>]*?\ssrc\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/gi,
    (_, start: string) => `${start}"${NOTHING}"`,
  );
}

// The page the frame shows: the learner's HTML inside the world, their CSS after the base.
export function worldDocument({ html, css }: WebSource, extraCss = ""): string {
  const style = (text: string) => `<style>${text.replace(/<\/(style)/gi, "<\\/$1")}</style>`;

  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    `<meta http-equiv="Content-Security-Policy" content="${policy}">` +
    `${style(baseCss)}${style(css)}${extraCss === "" ? "" : style(extraCss)}` +
    `</head><body><div id="world">${silencePictures(html)}</div></body></html>`
  );
}

// The HTML of an arrangement of blocks: each block inside the nearest block before it that is one
// level shallower. `html` is the block's opening tag; pictures get a name to point at.
export function blocksHtml(
  arrangement: readonly Placement[],
  blocks: readonly { id: string; html: string }[],
): string {
  const open: { tag: string; depth: number }[] = [];
  let html = "";
  const close = (depth: number) => {
    while (open.length > 0 && open[open.length - 1].depth >= depth) {
      const element = open.pop();
      if (element) html += `</${element.tag}>`;
    }
  };

  for (const { block, depth } of arrangement) {
    const opening = blocks.find((candidate) => candidate.id === block)?.html;
    const tag = opening ? /^<([a-z]+)/i.exec(opening)?.[1]?.toLowerCase() : undefined;
    if (!opening || !tag) continue;
    close(depth);
    if (tag === "img") {
      html += opening.replace(/>$/, ' src="plank.svg" alt="">');
    } else {
      html += opening;
      open.push({ tag, depth });
    }
  }
  close(0);

  return html;
}

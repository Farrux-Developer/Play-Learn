// The plot of Coder City as a web page: what the learner's HTML and CSS become in the hidden frame
// that the checks measure and the city is built from. Pure strings, so Node tests it.
//
// The plot is PLOT_WIDTH by PLOT_HEIGHT CSS pixels, seen from above: an element's box is the land
// its building stands on. The frame runs no scripts and its policy refuses every request.

export const PLOT_WIDTH = 480;
export const PLOT_HEIGHT = 320;
// The narrowest the plot gets: the adaptive mission's slider, and the Chaos Troll's squeeze.
export const NARROW_WIDTH = 300;

export type CitySource = { html: string; css: string };

const policy = "default-src 'none'; style-src 'unsafe-inline'";

// The city's kit: a class is a kind of building, with the size of its land. Every rule is wrapped
// in :where(), so its specificity is 0 and any rule the learner writes wins over it.
const kit: readonly (readonly [string, number, number])[] = [
  ["house", 56, 56],
  ["tower", 48, 48],
  ["tree", 28, 28],
  ["lamp", 16, 16],
  ["light", 24, 24],
  ["fountain", 40, 40],
  ["lift", 24, 24],
];

const containers = "header,main,footer,section,nav,article,aside,.street,.block,.town";

const baseCss = [
  "html,body{margin:0;padding:0;background:transparent;overflow:hidden}",
  `body{width:100%;height:${String(PLOT_HEIGHT)}px}`,
  `#city{position:relative;width:100%;height:${String(PLOT_HEIGHT)}px;font:10px/1.2 sans-serif;color:#000}`,
  `:where(#city) :where(${containers}){display:block;min-height:24px;padding:6px}`,
  ":where(#city) :where(a){display:inline-block;min-width:16px;min-height:16px}",
  ...kit.map(
    ([name, width, height]) =>
      `:where(#city) :where(.${name}){width:${String(width)}px;height:${String(height)}px}`,
  ),
].join("\n");

// No animation runs in a frame that is only measured: boxes are where they end up.
const still = "#city *{animation:none!important}";

const style = (text: string) => `<style>${text.replace(/<\/(style)/gi, "<\\/$1")}</style>`;

// Strips what could reach outside the frame even without scripts: the policy refuses requests
// anyway, but a <meta> refresh or a <base> would still be read by the browser.
function tame(html: string): string {
  return html.replace(/<(meta|base|link|script|iframe|object|embed)\b[^>]*>/gi, "");
}

// The page the frame shows: the learner's HTML inside the plot, their CSS after the base. `before`
// goes between the two (the Chaos Troll's rules), `after` last.
export function plotDocument(
  { html, css }: CitySource,
  { before = "", after = "" }: { before?: string; after?: string } = {},
): string {
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    `<meta http-equiv="Content-Security-Policy" content="${policy}">` +
    style(baseCss) +
    (before === "" ? "" : style(before)) +
    style(css) +
    style(after === "" ? still : `${after}\n${still}`) +
    `</head><body><div id="city">${tame(html)}</div></body></html>`
  );
}

// The page that the tour builds in Coder City, in four steps: the bare HTML, its paint, its layout
// and its lights. The same plot and kit as a mission's (lib/games/city/plot.ts).
import type { CitySource } from "@/lib/games/city/plot";

const html = (isLit: boolean) => {
  const on = isLit ? " on" : "";
  const lamp = `<i class="lamp${on}"></i>`;
  const tree = '<i class="tree"></i>';

  return [
    `<header class="top"><h1></h1>${tree}${lamp}<b class="fountain${on}"></b>${lamp}${tree}</header>`,
    `<nav><a href="#"></a><a href="#"></a><a href="#"></a><a href="#"></a><a href="#"></a></nav>`,
    '<main class="street">',
    '<div class="house"></div><div class="tower"></div><div class="house"></div>',
    '<div class="house"></div><div class="tower"></div><div class="house"></div>',
    "</main>",
    `<footer class="park">${tree}${lamp}${tree}${tree}${lamp}${tree}${tree}</footer>`,
  ].join("");
};

const paint = [
  ".house { background: tomato; color: gold; }",
  ".tower { background: teal; color: gold; border-radius: 24px; }",
  ".house:nth-child(4) { background: goldenrod; border-radius: 20px; }",
  "h1 { background: goldenrod; width: 44px; height: 44px; margin: 0; }",
  ".fountain { background: lightblue; }",
].join("\n");

const layout = [
  ".street { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 14px; height: 78px; }",
  ".top, .park { display: flex; justify-content: space-between; align-items: center; padding: 8px 20px; }",
  ".park { height: 44px; }",
  "nav { display: flex; justify-content: space-between; padding: 4px 30px; }",
].join("\n");

const bare = [
  ".house, .tower { float: left; margin: 2px; }",
  ".lamp, .tree, .fountain { display: inline-block; }",
  "h1 { width: 44px; height: 30px; margin: 0; }",
].join("\n");

export const tourCity: readonly CitySource[] = [
  { html: html(false), css: bare },
  { html: html(false), css: `${bare}\n${paint}` },
  { html: html(false), css: `${paint}\n${layout}\n.lamp, .tree, .fountain { display: block; }` },
  { html: html(true), css: `${paint}\n${layout}\n.lamp, .tree, .fountain { display: block; }` },
];

// Seconds between two steps.
export const CITY_STEP = 2.4;

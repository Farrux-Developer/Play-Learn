// The scripts a page loads: how big each is, and which libraries it holds.
import { gzipSync } from "node:zlib";

const [origin, path] = process.argv.slice(2);
const marks = {
  "use-intl": "MISSING_MESSAGE",
  "icu parser": "selectordinal",
  "intl-messageformat": "MISSING_INTL_API",
  "next-intl nav": "localeCookie",
  react: "react.transitional.element",
  "react-dom": "hydrateRoot",
  zustand: "getInitialState",
  supabase: "supabase",
  three: "WebGLRenderer",
  motion: "framer",
  "next router": "next-router-state-tree",
};
const html = await (await fetch(origin + path)).text();
const sources = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]))];
let total = 0;
for (const source of sources) {
  const body = Buffer.from(await (await fetch(new URL(source, origin))).arrayBuffer());
  const text = body.toString("utf8");
  const held = Object.entries(marks)
    .filter(([, mark]) => text.includes(mark))
    .map(([name]) => name);
  total += gzipSync(body).length;
  console.log(`${String(body.length).padStart(7)} ${String(gzipSync(body).length).padStart(6)} gz  ${source.split("/").pop()}  ${held.join(", ")}`);
}
console.log(`total gz ${total}`);

// What a first visit to a page downloads as script, and how big the page itself is.
import { gzipSync } from "node:zlib";

const [origin, ...paths] = process.argv.slice(2);
for (const path of paths) {
  const response = await fetch(origin + path, { redirect: "follow" });
  const html = await response.text();
  const sources = new Set(
    [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => match[1]),
  );
  let raw = 0;
  let zipped = 0;
  for (const source of sources) {
    const body = Buffer.from(await (await fetch(new URL(source, origin))).arrayBuffer());
    raw += body.length;
    zipped += gzipSync(body).length;
  }
  const page = Buffer.from(html);
  console.log(
    `${path} -> ${response.url.replace(origin, "")} ${response.status}: html ${page.length} B (${gzipSync(page).length} gz), ` +
      `${sources.size} scripts ${raw} B (${zipped} gz), lang=${/<html[^>]*lang="([^"]*)"/.exec(html)?.[1]}`,
  );
}

// Reads the bundle analyzer's client report and adds up what each named package weighs.
import { readFileSync } from "node:fs";

const html = readFileSync(".next/analyze/client.html", "utf8");
const start = html.indexOf("window.chartData = ") + "window.chartData = ".length;
const end = html.indexOf(";\n", start);
const data = JSON.parse(html.slice(start, end));
const names = ["next-intl", "use-intl", "icu-minify", "intl-messageformat", "@formatjs", "negotiator", "zustand", "motion"];
const totals = new Map();
const files = [];
function walk(node, chunk) {
  if (node.groups) {
    for (const child of node.groups) walk(child, chunk);
    return;
  }
  const path = node.path ?? node.label ?? "";
  for (const name of names) {
    if (path.includes(`node_modules/${name}/`)) {
      const sum = totals.get(name) ?? { parsed: 0, gzip: 0 };
      sum.parsed += node.parsedSize ?? 0;
      sum.gzip += node.gzipSize ?? 0;
      totals.set(name, sum);
      if (name.includes("intl") || name === "icu-minify" || name === "@formatjs") {
        files.push(`${String(node.parsedSize).padStart(7)} ${String(node.gzipSize).padStart(6)} gz ${chunk} ${path.split("node_modules/").pop()}`);
      }
    }
  }
}
for (const bundle of data) walk(bundle, bundle.label.split("/").pop().slice(0, 28));
for (const [name, sum] of totals) console.log(`${name}: parsed ${sum.parsed} B, gzip ${sum.gzip} B`);
console.log(files.sort().reverse().slice(0, 60).join("\n"));

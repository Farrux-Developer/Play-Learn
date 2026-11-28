/**
 * Production Vite bundle budget check (`npm run budget:check`):
 * - Initial entry JS + modulepreloads from dist/index.html <= 120 KB gz
 * - Each lazy playable game chunk <= 50 KB gz
 * - Entry CSS <= 25 KB gz
 * - First-screen Latin woff2 fonts <= 120 KB
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const distDir = path.resolve('dist');
const indexPath = path.join(distDir, 'index.html');
const assetsDir = path.join(distDir, 'assets');

if (!fs.existsSync(indexPath) || !fs.existsSync(assetsDir)) {
  console.error('Missing dist/ build output. Run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(indexPath, 'utf8');
const assetFiles = fs.readdirSync(assetsDir);

function gzSizeKb(filePath) {
  const bytes = zlib.gzipSync(fs.readFileSync(filePath)).length;
  return Number((bytes / 1024).toFixed(2));
}

function rawSizeKb(filePath) {
  return Number((fs.statSync(filePath).size / 1024).toFixed(2));
}

// Parse initial JS (module script + modulepreload links in dist/index.html)
const initialJsMatches = [...html.matchAll(/assets\/([^"']+\.js)/g)].map((m) => m[1]);
const uniqueInitialJs = Array.from(new Set(initialJsMatches));
let initialJsKb = 0;
for (const file of uniqueInitialJs) {
  const p = path.join(assetsDir, file);
  if (fs.existsSync(p)) initialJsKb += gzSizeKb(p);
}
initialJsKb = Number(initialJsKb.toFixed(2));

// Parse CSS
const cssFiles = assetFiles.filter((f) => f.endsWith('.css'));
let cssKb = 0;
for (const file of cssFiles) {
  cssKb += gzSizeKb(path.join(assetsDir, file));
}
cssKb = Number(cssKb.toFixed(2));

// Lazy game chunks (every *Game-*.js chunk must be > 0 and <= 50 KB gz)
const gameChunks = assetFiles.filter((f) => /Game-.*\.js$/.test(f)).sort();

// Base latin woff2 font files rendered on first screen (excludes latin-ext unless characters need it)
const firstScreenFonts = assetFiles.filter(
  (f) => f.endsWith('.woff2') && f.includes('-latin-') && !f.includes('-latin-ext-')
);
const fontKb = Number(
  firstScreenFonts.reduce((s, f) => s + rawSizeKb(path.join(assetsDir, f)), 0).toFixed(2)
);

const checks = [
  { name: 'Initial JS (entry + preloads)', actual: initialJsKb, budget: 120, unit: 'KB gz' },
  { name: 'CSS total', actual: cssKb, budget: 25, unit: 'KB gz' },
  ...gameChunks.map((f) => ({
    name: `Lazy chunk: ${f.replace(/-.+\.js$/, '')}`,
    actual: gzSizeKb(path.join(assetsDir, f)),
    budget: 50,
    unit: 'KB gz',
  })),
  { name: 'First-screen Latin woff2 fonts', actual: fontKb, budget: 120, unit: 'KB raw' },
];

let failed = false;
console.log('=== Vite Production Bundle Budgets ===');
for (const c of checks) {
  const ok = c.actual <= c.budget && (c.name.includes('Lazy') ? c.actual > 0 : true);
  if (!ok) failed = true;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name.padEnd(32)} ${c.actual} / ${c.budget} ${c.unit}`);
}

if (failed) {
  console.error('\nBudget or code-split check failed!');
  process.exit(1);
}

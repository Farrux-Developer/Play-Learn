/**
 * Generates the complete zero-dependency neutral brand & favicon bundle from geometric primitives (`</>` + Play triangle):
 * - public/icon.svg (adapts light/dark via prefers-color-scheme)
 * - public/favicon.ico (multi-size 16/32/48 ICO wrapping crisp PNGs)
 * - public/apple-touch-icon.png (180x180 opaque, ~10% margin)
 * - public/icon-192.png (192x192 any)
 * - public/icon-512.png (512x512 any)
 * - public/icon-maskable-512.png (512x512 maskable, 80% safe zone)
 * - public/og-image.png (1200x630 social share banner)
 * - public/robots.txt & public/sitemap.xml
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const pubDir = path.resolve('public');
fs.mkdirSync(pubDir, { recursive: true });

// 1. Neutral brand SVG (`</>` brackets + Play triangle, adaptive light/dark theme)
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <style>
    .bg { fill: #1B3A9E; }
    .ring { stroke: #12A39A; }
    .code { stroke: #F5F8FC; }
    .play { fill: #E3A21A; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: #0F1A33; }
      .ring { stroke: #12A39A; }
      .code { stroke: #EAF2FF; }
      .play { fill: #E3A21A; }
    }
  </style>
  <rect class="bg" x="2" y="2" width="60" height="60" rx="14" />
  <rect class="ring" x="4" y="4" width="56" height="56" rx="12" fill="none" stroke-width="3" />
  <path class="code" d="M21 22L12 32L21 42" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
  <path class="code" d="M43 22L52 32L43 42" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
  <polygon class="play" points="28,22 41,32 28,42" />
</svg>
`;
fs.writeFileSync(path.join(pubDir, 'icon.svg'), iconSvg, 'utf8');

// Pure-Node RGBA PNG encoder + 2D vector rasterizer (4x4 supersampled AA)
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcBuf), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePngRgba(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function distToSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
  const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by);
  const d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy);
  const d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function pointInRoundedRect(x, y, rx, ry, rw, rh, rad) {
  const cx = Math.max(rx + rad, Math.min(x, rx + rw - rad));
  const cy = Math.max(ry + rad, Math.min(y, ry + rh - rad));
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh && Math.hypot(x - cx, y - cy) <= rad + 0.001;
}

function renderBrandIcon(size, options = {}) {
  const { maskable = false, opaqueSquare = false } = options;
  const buf = Buffer.alloc(size * size * 4);
  const bg = hexRgb('#1B3A9E');
  const ring = hexRgb('#12A39A');
  const code = hexRgb('#F5F8FC');
  const play = hexRgb('#E3A21A');

  const padScale = maskable ? 0.78 : opaqueSquare ? 0.88 : 1.0;
  const ss = 3; // 3x3 supersampling

  const samplePixel = (nx, ny) => {
    // Base full-bleed background for maskable & opaque square
    let r = bg[0];
    let g = bg[1];
    let b = bg[2];
    let a = 255;

    if (!maskable && !opaqueSquare) {
      if (!pointInRoundedRect(nx, ny, 0.03, 0.03, 0.94, 0.94, 0.22)) {
        return [0, 0, 0, 0];
      }
    }

    // Transform into normalized 0..1 emblem coordinates
    const ex = (nx - 0.5) / padScale + 0.5;
    const ey = (ny - 0.5) / padScale + 0.5;

    // Outer Feruza border ring inside non-opaque icon
    if (!maskable) {
      const outer = pointInRoundedRect(ex, ey, 0.05, 0.05, 0.90, 0.90, 0.19);
      const inner = pointInRoundedRect(ex, ey, 0.10, 0.10, 0.80, 0.80, 0.14);
      if (outer && !inner) {
        r = ring[0];
        g = ring[1];
        b = ring[2];
      }
    } else {
      // Subtle Feruza inner badge frame inside maskable safe zone
      const outer = pointInRoundedRect(ex, ey, 0.08, 0.08, 0.84, 0.84, 0.18);
      const inner = pointInRoundedRect(ex, ey, 0.13, 0.13, 0.74, 0.74, 0.13);
      if (outer && !inner) {
        r = ring[0];
        g = ring[1];
        b = ring[2];
      }
    }

    // Left bracket `<`
    const strokeW = 0.044;
    const dLeftTop = distToSegment(ex, ey, 0.33, 0.33, 0.18, 0.50);
    const dLeftBot = distToSegment(ex, ey, 0.18, 0.50, 0.33, 0.67);
    // Right bracket `>`
    const dRightTop = distToSegment(ex, ey, 0.67, 0.33, 0.82, 0.50);
    const dRightBot = distToSegment(ex, ey, 0.82, 0.50, 0.67, 0.67);

    if (Math.min(dLeftTop, dLeftBot, dRightTop, dRightBot) <= strokeW) {
      r = code[0];
      g = code[1];
      b = code[2];
    }

    // Center Play triangle
    if (pointInTriangle(ex, ey, 0.42, 0.33, 0.64, 0.50, 0.42, 0.67)) {
      r = play[0];
      g = play[1];
      b = play[2];
    }

    return [r, g, b, a];
  };

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sa = 0;
      for (let sy = 0; sy < ss; sy += 1) {
        for (let sx = 0; sx < ss; sx += 1) {
          const nx = (x + (sx + 0.5) / ss) / size;
          const ny = (y + (sy + 0.5) / ss) / size;
          const [pr, pg, pb, pa] = samplePixel(nx, ny);
          sr += pr * (pa / 255);
          sg += pg * (pa / 255);
          sb += pb * (pa / 255);
          sa += pa;
        }
      }
      const samples = ss * ss;
      const idx = (y * size + x) * 4;
      const alpha = Math.round(sa / samples);
      if (alpha === 0) {
        buf[idx] = 0;
        buf[idx + 1] = 0;
        buf[idx + 2] = 0;
        buf[idx + 3] = 0;
      } else {
        const invA = 255 / alpha;
        buf[idx] = Math.min(255, Math.round((sr / samples) * invA));
        buf[idx + 1] = Math.min(255, Math.round((sg / samples) * invA));
        buf[idx + 2] = Math.min(255, Math.round((sb / samples) * invA));
        buf[idx + 3] = alpha;
      }
    }
  }
  return encodePngRgba(size, size, buf);
}

// Build multi-image .ico wrapping 16x16, 32x32, 48x48 PNG payloads
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (icon)
  header.writeUInt16LE(entries.length, 4);

  const dirEntries = [];
  let offset = 6 + entries.length * 16;
  for (const { size, png } of entries) {
    const entry = Buffer.alloc(16);
    entry[0] = size === 256 ? 0 : size;
    entry[1] = size === 256 ? 0 : size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirEntries.push(entry);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.png)]);
}

// Render 1200x630 Open Graph geometric banner (Kobalt + Siyoh + majolica grid + large brand mark)
function renderOgBanner() {
  const width = 1200;
  const height = 630;
  const buf = Buffer.alloc(width * height * 4);
  const bgTop = hexRgb('#0F1A33');
  const bgAcc = hexRgb('#1B3A9E');
  const feruza = hexRgb('#12A39A');
  const zarhal = hexRgb('#E3A21A');
  const chalk = hexRgb('#F5F8FC');

  for (let y = 0; y < height; y += 1) {
    const t = y / height;
    const baseR = Math.round(bgTop[0] * (1 - t * 0.25) + bgAcc[0] * (t * 0.25));
    const baseG = Math.round(bgTop[1] * (1 - t * 0.25) + bgAcc[1] * (t * 0.25));
    const baseB = Math.round(bgTop[2] * (1 - t * 0.25) + bgAcc[2] * (t * 0.25));

    for (let x = 0; x < width; x += 1) {
      let r = baseR;
      let g = baseG;
      let b = baseB;

      // Subtle tile grid (60px)
      if (x % 60 === 0 || y % 60 === 0) {
        r = Math.min(255, r + 10);
        g = Math.min(255, g + 14);
        b = Math.min(255, b + 20);
      }

      // Top & bottom Feruza / Zarhal accent stripes
      if (y < 10) {
        [r, g, b] = feruza;
      } else if (y > height - 10) {
        [r, g, b] = zarhal;
      }

      // Left emblem badge area (center x=260, y=315, size=240)
      const ex = (x - 140) / 240;
      const ey = (y - 195) / 240;
      if (ex >= 0 && ex <= 1 && ey >= 0 && ey <= 1) {
        if (pointInRoundedRect(ex, ey, 0.02, 0.02, 0.96, 0.96, 0.22)) {
          const outer = pointInRoundedRect(ex, ey, 0.04, 0.04, 0.92, 0.92, 0.20);
          const inner = pointInRoundedRect(ex, ey, 0.09, 0.09, 0.82, 0.82, 0.15);
          if (outer && !inner) {
            [r, g, b] = feruza;
          } else {
            [r, g, b] = bgAcc;
            const strokeW = 0.045;
            const dMin = Math.min(
              distToSegment(ex, ey, 0.33, 0.33, 0.18, 0.50),
              distToSegment(ex, ey, 0.18, 0.50, 0.33, 0.67),
              distToSegment(ex, ey, 0.67, 0.33, 0.82, 0.50),
              distToSegment(ex, ey, 0.82, 0.50, 0.67, 0.67)
            );
            if (dMin <= strokeW) [r, g, b] = chalk;
            if (pointInTriangle(ex, ey, 0.42, 0.33, 0.64, 0.50, 0.42, 0.67)) [r, g, b] = zarhal;
          }
        }
      }

      // Right Silk Road 10-stage geometric bar preview (x=460..1080)
      if (x >= 460 && x <= 1080 && y >= 220 && y <= 240) {
        [r, g, b] = feruza;
      }
      if (x >= 460 && x <= 1080 && y >= 278 && y <= 388) {
        if (pointInRoundedRect((x - 460) / 620, (y - 278) / 110, 0, 0, 1, 1, 0.12)) {
          [r, g, b] = [22, 36, 71];
        }
      }
      if (x >= 460 && x <= 1080 && y >= 420 && y <= 440) {
        const seg = Math.floor((x - 460) / 62);
        const within = (x - 460) % 62;
        if (within < 48) {
          [r, g, b] = seg < 3 ? zarhal : feruza;
        }
      }

      const idx = (y * width + x) * 4;
      buf[idx] = r;
      buf[idx + 1] = g;
      buf[idx + 2] = b;
      buf[idx + 3] = 255;
    }
  }
  return encodePngRgba(width, height, buf);
}

const ico16 = renderBrandIcon(16);
const ico32 = renderBrandIcon(32);
const ico48 = renderBrandIcon(48);
fs.writeFileSync(
  path.join(pubDir, 'favicon.ico'),
  buildIco([
    { size: 16, png: ico16 },
    { size: 32, png: ico32 },
    { size: 48, png: ico48 },
  ])
);
fs.writeFileSync(path.join(pubDir, 'apple-touch-icon.png'), renderBrandIcon(180, { opaqueSquare: true }));
fs.writeFileSync(path.join(pubDir, 'icon-192.png'), renderBrandIcon(192));
fs.writeFileSync(path.join(pubDir, 'icon-512.png'), renderBrandIcon(512));
fs.writeFileSync(path.join(pubDir, 'icon-maskable-512.png'), renderBrandIcon(512, { maskable: true }));
fs.writeFileSync(path.join(pubDir, 'og-image.png'), renderOgBanner());

// Also keep pwa-*.png removed if stale or alias? Better keep single canonical names referenced everywhere.
for (const oldFile of ['pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png']) {
  const p = path.join(pubDir, oldFile);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

fs.writeFileSync(
  path.join(pubDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: https://play-learn-fzcxg99i8-farrux2.vercel.app/sitemap.xml\n`,
  'utf8'
);

const stageIds = [
  'samarqand', 'buxoro', 'xiva', 'shahrisabz', 'termiz',
  'andijon', 'namangan', 'fargona', 'nukus', 'toshkent',
];
const urls = [
  '/',
  '/yol',
  '/oyinlar',
  '/oyin/robot-labirint',
  '/lugat',
  '/loyihalar',
  '/oqituvchi',
  '/men',
  ...stageIds.map((s) => `/yol/${s}`),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/xmlns/sitemap/0.9">
${urls.map((u) => `  <url><loc>https://play-learn-fzcxg99i8-farrux2.vercel.app${u}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(pubDir, 'sitemap.xml'), sitemap, 'utf8');

console.log('Generated brand & SEO asset bundle in public/: icon.svg, favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png, og-image.png, robots.txt, sitemap.xml');

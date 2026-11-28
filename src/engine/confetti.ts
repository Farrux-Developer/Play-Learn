/**
 * Geometric girih / doppi confetti burst (<= 1.8s, skippable via click/Esc).
 * Caps at <= 12 particles in liteMode and skips displacement when motion is paused.
 */
import { progress } from './store';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  color: string;
  shape: 'diamond' | 'chevron';
}

const COLORS = ['#F5A800', '#19B7A6', '#0F4C81', '#EAF2FF'];

export function fireGirihConfetti(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const s = progress.value.settings;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (s.reduceMotion || reduced) return;

  const isLite = s.liteMode || document.documentElement.dataset.tier === 'lite';
  const count = isLite ? 12 : 28;

  const canvas = document.createElement('canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:auto;z-index:80;cursor:pointer;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const particles: Particle[] = Array.from({ length: count }, (_, idx) => {
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.4;
    const speed = 5 + Math.random() * 8;
    return {
      x: canvas.width * (0.35 + Math.random() * 0.3),
      y: canvas.height * 0.45,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 7 + (idx % 4) * 2,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.16,
      color: COLORS[idx % COLORS.length]!,
      shape: idx % 2 === 0 ? 'diamond' : 'chevron',
    };
  });

  let raf = 0;
  let stopped = false;
  const start = performance.now();

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    window.cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    canvas.remove();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') cleanup();
  };
  canvas.addEventListener('click', cleanup);
  window.addEventListener('keydown', onKey);

  const draw = (now: number) => {
    if (stopped) return;
    const elapsed = now - start;
    if (elapsed > 1800) {
      cleanup();
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const alpha = elapsed > 1400 ? Math.max(0, 1 - (elapsed - 1400) / 400) : 1;
    ctx.globalAlpha = alpha;

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vrot;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.72, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(-p.size, 0);
        ctx.lineTo(0, -p.size * 0.7);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(0, -p.size * 0.25);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    raf = window.requestAnimationFrame(draw);
  };

  raf = window.requestAnimationFrame(draw);
}

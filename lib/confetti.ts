// A burst of confetti for a win: about eighty pieces in the directions' colours, drawn on a canvas
// laid over the page for two and a half seconds, then removed. It takes no clicks, is hidden from
// assistive technology, and does nothing under reduced motion. Import it lazily, at the win.
import { islandColors } from "@/lib/design-tokens";

const COLORS = Object.values(islandColors).map(({ top }) => top);
const PIECES = 80;
const LIFETIME_MS = 2500;

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  angle: number;
  size: number;
  color: string;
};

export function burstConfetti(origin?: { x: number; y: number }): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  const ratio = Math.min(2, window.devicePixelRatio);
  const [width, height] = [window.innerWidth, window.innerHeight];
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.testid = "confetti";
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "60",
  });
  document.body.append(canvas);
  const context = canvas.getContext("2d");
  if (!context) {
    canvas.remove();
    return;
  }
  context.scale(ratio, ratio);

  const from = origin ?? { x: width / 2, y: height * 0.35 };
  const pieces: Piece[] = Array.from({ length: PIECES }, (_, index) => {
    const direction = (index / PIECES) * Math.PI * 2;
    const speed = 4 + Math.random() * 7;

    return {
      x: from.x,
      y: from.y,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed - 6,
      spin: (Math.random() - 0.5) * 0.4,
      angle: Math.random() * Math.PI,
      size: 6 + Math.random() * 6,
      color: COLORS[index % COLORS.length] ?? "#60a5fa",
    };
  });

  const start = performance.now();
  const step = (now: number) => {
    const elapsed = now - start;
    context.clearRect(0, 0, width, height);
    context.globalAlpha = Math.max(0, 1 - elapsed / LIFETIME_MS);
    for (const piece of pieces) {
      piece.vy += 0.25;
      piece.vx *= 0.985;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.angle += piece.spin;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      context.restore();
    }
    if (elapsed < LIFETIME_MS) requestAnimationFrame(step);
    else canvas.remove();
  };
  requestAnimationFrame(step);
}

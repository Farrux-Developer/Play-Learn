// A burst of confetti over the page, for a new level. Drawn on a canvas of its own that removes
// itself when the last piece has fallen; loaded only when a level is reached
// (components/progress/progress-celebration.tsx).

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  spin: number;
  angle: number;
  color: string;
};

const PIECES = 140;
const SECONDS = 2.8;
const GRAVITY = 900;

export function burst(colors: readonly string[]): void {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  const ratio = Math.min(window.devicePixelRatio, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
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
  context.scale(ratio, ratio);

  // Thrown up from two points at the bottom corners, toward the middle.
  const pieces: Piece[] = Array.from({ length: PIECES }, (_, index) => {
    const fromLeft = index % 2 === 0;
    const angle = (fromLeft ? -60 : -120) * (Math.PI / 180) + (Math.random() - 0.5) * 0.7;
    const speed = 700 + Math.random() * 500;

    return {
      x: fromLeft ? width * 0.1 : width * 0.9,
      y: height + 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      spin: (Math.random() - 0.5) * 12,
      angle: Math.random() * Math.PI,
      color: colors[index % colors.length] ?? "#ffffff",
    };
  });

  let last = performance.now();
  const started = last;
  const frame = (now: number) => {
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    const age = (now - started) / 1000;
    context.clearRect(0, 0, width, height);
    context.globalAlpha = Math.max(0, 1 - Math.max(0, age - SECONDS + 0.8) / 0.8);
    for (const piece of pieces) {
      piece.vy += GRAVITY * seconds;
      piece.vx *= 0.99;
      piece.x += piece.vx * seconds;
      piece.y += piece.vy * seconds;
      piece.angle += piece.spin * seconds;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      context.restore();
    }
    if (age < SECONDS) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

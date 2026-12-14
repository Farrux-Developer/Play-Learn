"use client";

import { useEffect } from "react";
import { KNOCKS, knocksAfter, konamiAfter } from "@/lib/secrets";
import { readHour, showHour } from "@/lib/theme/daylight";
import { useGuideStore } from "@/store/guide-store";

// The festival: how long it lasts, and how many paper lanterns rise over the page.
const FESTIVAL_MS = 10_000;
const LANTERNS = 18;
const PAPERS = ["web", "ai", "backend", "game-dev"] as const;

const canMove = () => window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

// The old cheat code opens a festival: paper lanterns rise over the page while the light of every
// 3D scene runs through a whole day.
function festival(): () => void {
  if (!canMove()) return () => undefined;
  const sky = document.createElement("div");
  sky.setAttribute("aria-hidden", "true");
  sky.dataset.testid = "festival";
  sky.style.cssText = "position:fixed;inset:0;z-index:50;pointer-events:none;overflow:hidden";
  for (let index = 0; index < LANTERNS; index += 1) {
    const paper = PAPERS[index % PAPERS.length] ?? "web";
    const size = 26 + ((index * 17) % 30);
    const lantern = document.createElement("div");
    lantern.style.cssText = [
      "position:absolute",
      "bottom:-90px",
      `left:${String((index * 61 + 7) % 96)}%`,
      `width:${String(size)}px`,
      `height:${String(size * 1.25)}px`,
      "border-radius:45% 45% 38% 38%",
      `background:var(--island-${paper})`,
      `border-bottom:${String(size * 0.16)}px solid var(--island-${paper}-side)`,
    ].join(";");
    const sway = index % 2 === 0 ? 26 : -26;
    lantern.animate(
      [
        { transform: "translate(0, 0) rotate(0deg)" },
        { transform: `translate(${String(sway)}px, -42vh) rotate(${String(sway / 6)}deg)` },
        { transform: `translate(${String(-sway)}px, -84vh) rotate(${String(-sway / 6)}deg)` },
        { transform: "translate(0, calc(-100vh - 180px)) rotate(0deg)" },
      ],
      {
        duration: FESTIVAL_MS * (0.55 + ((index * 7) % 10) / 25),
        delay: (index * 190) % 2400,
        easing: "linear",
        fill: "both",
      },
    );
    sky.append(lantern);
  }
  document.body.append(sky);

  const from = readHour();
  const start = performance.now();
  const clock = setInterval(() => {
    showHour((from + ((performance.now() - start) / FESTIVAL_MS) * 24) % 24);
  }, 50);
  const stop = () => {
    clearInterval(clock);
    clearTimeout(timer);
    showHour(null);
    sky.remove();
  };
  const timer = setTimeout(stop, FESTIVAL_MS);

  return stop;
}

// Knocking on the logo makes its four pieces jump out of their places and back.
function shuffle(logo: Element) {
  if (!canMove()) return;
  logo.querySelectorAll("rect").forEach((piece, index) => {
    const x = index % 2 === 0 ? 12 : -12;
    const y = index < 2 ? 12 : -12;
    piece.animate(
      [
        { transform: "none" },
        { transform: `translate(${String(x)}px, 0)` },
        { transform: `translate(${String(x)}px, ${String(y)}px)` },
        { transform: `translate(0, ${String(y)}px)` },
        { transform: "none" },
      ],
      { duration: 1400, easing: "ease-in-out" },
    );
  });
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  target.closest("input, textarea, select, [contenteditable='true']") !== null;

// Listens for the site's two hidden doors: the old cheat code on the keyboard, and a run of knocks
// on the logo. It draws nothing of its own.
export default function Secrets() {
  useEffect(() => {
    const { tell } = useGuideStore.getState();
    let typed = 0;
    let knocks: readonly number[] = [];
    let stopFestival: (() => void) | undefined;
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const next = konamiAfter(typed, event.code);
      typed = next.typed;
      if (!next.isDone) return;
      stopFestival?.();
      stopFestival = festival();
      tell("konami");
    };
    const onClick = (event: MouseEvent) => {
      const logo = event.target instanceof Element ? event.target.closest("[data-logo]") : null;
      if (!logo) return;
      knocks = knocksAfter(knocks, performance.now());
      if (knocks.length < KNOCKS) return;
      knocks = [];
      shuffle(logo);
      tell("knocks");
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);

    return () => {
      stopFestival?.();
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}

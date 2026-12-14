import { type MouseEvent, useCallback } from "react";
import { useRouter } from "@/i18n/navigation";
import type { IslandSlug } from "@/lib/game/islands";

// The cinematic way into a game: a disc of the island's colour opens from the place the visitor
// pressed until it covers the page, the game's name on it; the game's page opens under it, and the
// disc fades. It is a plain element beside the app's own tree, because it has to live through the
// change of page. Under reduced motion the page simply opens.

const COVER_MS = 620;
const HOLD_MS = 260;
const UNCOVER_MS = 420;
// A page that has not come by then is shown as it is.
const GIVE_UP_MS = 8000;
const EASE = "cubic-bezier(0.7, 0, 0.3, 1)";

type Flight = {
  href: string;
  island: IslandSlug;
  // The game's name, drawn on the disc while it covers the page.
  title: string;
  // Where the disc opens from, in the window's pixels; its middle by default.
  from?: { x: number; y: number };
};

// A press that opens the page here, and not in a new tab or a window.
export const isPlainPress = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function coverOf({ island, title, from }: Flight) {
  const { innerWidth: width, innerHeight: height } = window;
  const { x, y } = from ?? { x: width / 2, y: height / 2 };
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const cover = document.createElement("div");
  cover.dataset.testid = "fly-in";
  cover.setAttribute("aria-hidden", "true");
  cover.style.cssText =
    "position:fixed;inset:0;z-index:60;overflow:hidden;display:grid;place-items:center";
  const disc = document.createElement("div");
  disc.style.cssText = [
    "position:absolute",
    `left:${String(x - reach)}px`,
    `top:${String(y - reach)}px`,
    `width:${String(reach * 2)}px`,
    `height:${String(reach * 2)}px`,
    "border-radius:50%",
    `background:var(--island-${island})`,
  ].join(";");
  const name = document.createElement("p");
  name.textContent = title;
  name.className =
    "relative mx-4 rounded-tile bg-background px-6 py-3 text-center font-heading text-title shadow-lifted";
  const holder = document.createElement("div");
  holder.className = `dir-${island}`;
  holder.style.cssText = "position:relative;display:grid;place-items:center";
  holder.append(name);
  cover.append(disc, holder);

  return { cover, disc, name };
}

async function until(isDone: () => boolean) {
  const start = performance.now();
  while (!isDone() && performance.now() - start < GIVE_UP_MS) {
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
}

async function fly(flight: Flight, open: () => void) {
  const { cover, disc, name } = coverOf(flight);
  document.body.append(cover);
  const before = window.location.pathname;
  try {
    name.animate(
      [
        { opacity: 0, transform: "translateY(16px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320, delay: COVER_MS * 0.55, easing: "ease-out", fill: "both" },
    );
    await disc.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], {
      duration: COVER_MS,
      easing: EASE,
      fill: "both",
    }).finished;
    open();
    await until(() => window.location.pathname !== before);
    await new Promise((resolve) => setTimeout(resolve, HOLD_MS));
    await cover.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: UNCOVER_MS,
      easing: "ease-out",
      fill: "both",
    }).finished;
  } finally {
    cover.remove();
  }
}

export function useFlyIn() {
  const router = useRouter();

  return useCallback(
    (flight: Flight) => {
      const open = () => {
        router.push(flight.href);
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        open();

        return;
      }
      // One flight at a time: a second press while the disc opens changes nothing.
      if (document.querySelector("[data-testid=fly-in]")) return;
      fly(flight, open).catch((error: unknown) => {
        console.error(error);
        open();
      });
    },
    [router],
  );
}

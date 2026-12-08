"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { WorldBackdrop } from "@/components/games/web/world-backdrop";
import type { WebSource } from "@/content/schema";
import { useThemeMode } from "@/hooks/use-theme-mode";
import {
  WORLD_HEIGHT,
  WORLD_WIDTH,
  silencePictures,
  sketchCss,
  worldDocument,
} from "@/lib/games/web/world";

// The sketch's outline: near the theme's foreground, which reads on the sky of either theme.
const sketchColours = { dark: "#e2e8f0", light: "#1e293b" } as const;

// The learner's world as it stands, over its backdrop, with the sketch of the goal under it. The
// frames may not run scripts; the page writes into the learner's frame, so that a change of CSS
// eases in instead of reloading the world. Decoration for assistive technology: the editor and
// the HUD say everything the world shows.
export function WorldView({
  source,
  sketch,
  showSketch,
}: {
  source: WebSource;
  sketch: WebSource;
  showSketch: boolean;
}) {
  const t = useTranslations("Game.web");
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);
  const [isLoaded, setLoaded] = useState(false);
  // The first document of the learner's frame; later changes are written into it.
  const [initial] = useState(() => worldDocument(source));
  const mode = useThemeMode();
  // Drawn once the theme is known, in its colours, and again when it changes.
  const sketchDocument =
    mode === undefined ? "" : worldDocument(sketch, sketchCss(sketchColours[mode]));

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / WORLD_WIDTH);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const frameDocument = live.current?.contentDocument;
    if (!isLoaded || !frameDocument) return;
    const styles = frameDocument.querySelectorAll("style");
    const learnerStyle = styles.item(1);
    const world = frameDocument.getElementById("world");
    if (learnerStyle.textContent !== source.css) learnerStyle.textContent = source.css;
    const html = silencePictures(source.html);
    if (world && world.dataset.html !== html) {
      world.innerHTML = html;
      world.dataset.html = html;
    }
  }, [source, isLoaded]);

  const frameStyle = {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    transform: `scale(${String(scale)})`,
    // A frame whose colour scheme differs from the page's gets an opaque backdrop: the frames'
    // documents keep the default scheme, and so does the element, so the world stays see-through.
    colorScheme: "normal",
  };

  return (
    <div
      ref={box}
      data-testid="web-world"
      className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border"
    >
      <WorldBackdrop />
      {sketchDocument !== "" && (
        <iframe
          title={t("sketchTitle")}
          aria-hidden="true"
          tabIndex={-1}
          inert
          sandbox="allow-same-origin"
          srcDoc={sketchDocument}
          className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 ${showSketch ? "" : "invisible"}`}
          style={frameStyle}
        />
      )}
      <iframe
        ref={live}
        title={t("worldTitle")}
        aria-hidden="true"
        tabIndex={-1}
        inert
        sandbox="allow-same-origin"
        srcDoc={initial}
        onLoad={() => {
          setLoaded(true);
        }}
        className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
        style={frameStyle}
      />
    </div>
  );
}

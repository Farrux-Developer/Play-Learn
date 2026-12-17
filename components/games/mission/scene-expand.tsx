"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type RefObject } from "react";
import { Button } from "@/components/ui/button";

// Enlarge the scene in place so that the camera and animation are preserved. Escape
// and the browser's own controls also fire fullscreenchange.
export function SceneExpand({ scene }: { scene: RefObject<HTMLDivElement | null> }) {
  const t = useTranslations("GameKit");
  const [expanded, setExpanded] = useState(false);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const sync = () => {
      setExpanded(document.fullscreenElement === scene.current);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [scene]);
  // Only mounted in response to a WebGL scene's ready event in the browser.
  if (blocked || typeof document === "undefined" || !document.fullscreenEnabled) return null;
  const label = t(expanded ? "shrinkScene" : "expandScene");
  const Icon = expanded ? Minimize2 : Maximize2;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-touch"
      aria-label={label}
      title={label}
      className="absolute top-2 right-2 z-10 bg-popover shadow-glass"
      onClick={() => {
        const target = scene.current;
        if (!target) return;
        const change =
          document.fullscreenElement === target
            ? document.exitFullscreen()
            : target.requestFullscreen();
        void change.catch(() => {
          if (!document.fullscreenElement) setBlocked(true);
        });
      }}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ThemeIcon } from "@/components/theme-icon";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useThemeMode } from "@/hooks/use-theme-mode";
import { whenSceneMayStart } from "@/lib/scene-start";
import { pauseTransitions } from "@/lib/theme/pause-transitions";

function StillIcon() {
  return (
    <span className="theme-toggle-icon" data-testid="theme-icon">
      <ThemeIcon />
    </span>
  );
}

// Motion and its features stay out of every page's first load: this is fetched once the visitor
// has shown interest, and the still icon, which CSS draws right, is shown until then, and for
// good if the script never arrives (the page around the button must not fail with it).
const AnimatedThemeIcon = dynamic(() => import("@/components/theme-toggle-motion"), {
  ssr: false,
  loading: StillIcon,
});

// The day and night switch of the header: a sun that turns into a moon. Its label is fixed and
// `aria-pressed` says whether the night is on, which is how a switch is announced.
export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("Theme");
  const mode = useThemeMode();
  const { setTheme } = useTheme();
  const [isAnimated, setAnimated] = useState(false);
  const [hasFailed, setFailed] = useState(false);

  useEffect(
    () =>
      whenSceneMayStart(window, () => {
        setAnimated(true);
      }),
    [],
  );

  return (
    <Tooltip content={t("hint")} align="end" className={className}>
      <Button
        type="button"
        variant="ghost"
        size="icon-touch"
        aria-label={t("toggle")}
        aria-pressed={mode === undefined ? undefined : mode === "dark"}
        onClick={() => {
          pauseTransitions();
          setTheme(mode === "dark" ? "light" : "dark");
        }}
      >
        {isAnimated && !hasFailed ? (
          <SceneErrorBoundary
            onError={() => {
              setFailed(true);
            }}
          >
            <AnimatedThemeIcon mode={mode} />
          </SceneErrorBoundary>
        ) : (
          <StillIcon />
        )}
      </Button>
    </Tooltip>
  );
}

"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useStore } from "zustand";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { useSoundStore } from "@/store/sound-store";

// The switch of the interface sounds, off by default. The choice is kept in this browser and read
// after the first render, like saved progress.
export function SoundToggle() {
  const t = useTranslations("Sound");
  const enabled = useStore(useSoundStore, (state) => state.enabled);
  const toggle = useStore(useSoundStore, (state) => state.toggle);

  useEffect(() => {
    void useSoundStore.persist.rehydrate();
  }, []);

  return (
    <Tooltip content={enabled ? t("on") : t("off")} align="end">
      <Button
        type="button"
        variant="ghost"
        size="icon-touch"
        className="group"
        aria-label={t("toggle")}
        aria-pressed={enabled}
        onClick={toggle}
      >
        {enabled ? (
          <Volume2 aria-hidden="true" className="icon-pop size-5" />
        ) : (
          <VolumeX aria-hidden="true" className="icon-pop size-5 text-muted-foreground" />
        )}
      </Button>
    </Tooltip>
  );
}

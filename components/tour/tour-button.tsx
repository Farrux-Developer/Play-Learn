"use client";

import { Timer } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const Tour = dynamic(() => import("@/components/tour/tour"), { ssr: false });

// Starts the tour of the site in a minute. Nothing of it is downloaded until it is pressed.
export function TourButton({ className }: { className?: string }) {
  const t = useTranslations("Tour");
  const [isOpen, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="touch"
        aria-haspopup="dialog"
        aria-label={t("openLabel")}
        data-testid="tour-open"
        className={className}
        onClick={() => {
          setOpen(true);
        }}
      >
        <Timer aria-hidden="true" />
        {t("open")}
      </Button>
      {isOpen && (
        <Tour
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

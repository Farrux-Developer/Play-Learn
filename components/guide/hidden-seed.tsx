"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";
import { type SeedId, seedIds } from "@/lib/secrets";
import { cn } from "@/lib/utils";
import { useGuideStore } from "@/store/guide-store";
import { useSecrets } from "@/store/secrets-store";

// A small seed hidden on a page. Whoever finds all five grows the golden tree on the hall's
// island. A seed found leaves its place empty; nobody has to look for any.
export function HiddenSeed({ id, className }: { id: SeedId; className?: string }) {
  const t = useTranslations("Guide");
  const isRead = useHydrated(useSecrets);
  const isFound = useSecrets((state) => state.seeds.includes(id));

  useEffect(() => {
    if (!useSecrets.persist.hasHydrated()) void useSecrets.persist.rehydrate();
  }, []);

  if (!isRead || isFound) return <span className={cn("block size-11", className)} />;

  return (
    <button
      type="button"
      data-testid={`seed-${id}`}
      aria-label={t("seed")}
      onClick={() => {
        const { find, seeds } = useSecrets.getState();
        find(id);
        useGuideStore.getState().tell(seeds.length + 1 >= seedIds.length ? "allSeeds" : "seed");
      }}
      className={cn("grid size-11 cursor-pointer place-items-center rounded-sm", className)}
    >
      <svg viewBox="0 0 20 24" aria-hidden="true" focusable="false" className="h-5 w-4">
        <path d="M10 9c6 2 7 12 0 14C3 21 4 11 10 9z" className="fill-wood" />
        <path d="M10 10c0-4 2-7 6-8-.4 4-2 7-6 8z" className="fill-island-game-dev" />
      </svg>
    </button>
  );
}

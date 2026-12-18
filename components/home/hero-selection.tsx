"use client";

import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";
import { realmPictures } from "@/components/realm/realm-images";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { realmOf } from "@/lib/realms";

const Selection = createContext<{
  chosen: LandmarkId | null;
  pick: (id: LandmarkId | null) => void;
} | null>(null);
export function useSelection() {
  const value = useContext(Selection);
  if (!value) throw new Error("Missing HeroSelection");
  return value;
}
export function HeroSelection({ children }: { children: ReactNode }) {
  const [chosen, pick] = useState<LandmarkId | null>(null);
  return (
    <Selection.Provider value={{ chosen, pick }}>
      <section
        aria-labelledby="hero-title"
        data-testid="hero"
        data-chosen={chosen ?? undefined}
        data-realm={chosen ? realmOf(chosen) : undefined}
        className="home-hero relative isolate overflow-hidden text-foreground"
      >
        {children}
      </section>
    </Selection.Provider>
  );
}

// Fetch only the selected map. Remount it on a switch so a slow previous load
// cannot paint over the current island. The panorama stays underneath.
export function IslandMap() {
  const { chosen } = useSelection();
  if (!chosen) return null;
  const picture = realmPictures[realmOf(chosen) ?? "web"];
  return (
    <Image
      key={chosen}
      src={picture.image}
      alt=""
      fill
      sizes="100vw"
      loading="eager"
      data-world={chosen}
      style={{ objectPosition: String(picture.focus * 100) + "% 50%" }}
      onLoad={(e) => {
        e.currentTarget.dataset.loaded = "true";
      }}
      className="hero-world-bg object-cover"
    />
  );
}

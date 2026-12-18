"use client";

import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";
import sky from "@/Maps/intro/hero-panorama.webp";
import forest from "@/Maps/intro/realm-ai.webp";
import server from "@/Maps/intro/realm-backend.webp";
import workshop from "@/Maps/intro/realm-game.webp";
import city from "@/Maps/intro/realm-web.webp";
import { panorama, realmPictures } from "@/components/realm/realm-images";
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

// These files are compressed once by npm run maps:intro. Hashed static
// imports work even when the deployment cannot serve /_next/image.
const maps = { web: city, ai: forest, backend: server, "game-dev": workshop };

function Artwork({ id, onReady }: { id: LandmarkId | null; onReady?: () => void }) {
  const [original, setOriginal] = useState(false);
  const picture = id ? realmPictures[realmOf(id) ?? "web"] : null;
  const compressed = id ? maps[id] : sky;
  const source = original ? (picture?.image ?? panorama.image) : compressed;
  return (
    <Image
      src={source}
      alt=""
      fill
      unoptimized
      {...(id
        ? { loading: "eager" as const, fetchPriority: "high" as const }
        : { preload: true, placeholder: "blur" as const })}
      data-world={id ?? undefined}
      style={picture ? { objectPosition: String(picture.focus * 100) + "% 50%" } : undefined}
      onError={() => {
        setOriginal(true);
      }}
      onLoad={(e) => {
        e.currentTarget.dataset.loaded = "true";
        onReady?.();
      }}
      className={id ? "hero-world-bg object-cover" : "hero-bg object-cover"}
    />
  );
}

// Keep the last decoded island underneath the pending one. Removing an
// unselected image cancels its callback, including on rapid A → B → C taps.
function IslandMaps({ chosen }: { chosen: LandmarkId }) {
  const [shown, setShown] = useState<LandmarkId>();
  return (
    <>
      {shown && shown !== chosen && <Artwork key={shown} id={shown} />}
      <Artwork
        key={chosen}
        id={chosen}
        onReady={() => {
          setShown(chosen);
        }}
      />
    </>
  );
}

export function HeroBackdrop() {
  const { chosen } = useSelection();
  return (
    <>
      <Artwork id={null} />
      {chosen && <IslandMaps chosen={chosen} />}
    </>
  );
}

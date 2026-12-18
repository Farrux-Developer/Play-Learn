import type { StaticImageData } from "next/image";
import heroPanorama from "@/Maps/hero-panorama.jpeg";
import hubMap from "@/Maps/hub-map.jpeg";
import realmAi from "@/Maps/realm-ai.jpeg";
import realmBackend from "@/Maps/realm-backend.jpeg";
import realmGame from "@/Maps/realm-game.jpeg";
import realmWeb from "@/Maps/realm-web.jpeg";
import type { Realm } from "@/lib/realms";

// The pictures of the worlds, from the folder Maps/ at the root of the project. They are imported,
// so next/image knows their size, serves them as AVIF or WebP at the width a screen needs, and
// draws a blurred copy of each while it loads. To change a picture, replace its file and keep the
// name. Run npm run maps:intro to refresh the static intro files.
// Larger sources are welcome (2560 by 1440 for a world, 3:1 for the
// panorama); next/image scales it down.
//
// `mobile` is the same world drawn for a phone held upright (9:16, 1080 by 1920). Until a file
// exists the wide picture is cropped round `focus`, the share of its width where the world's
// heart lies. To add one, import it here and name it in the world's entry.
//
// `layers` are the panorama cut into planes for parallax, back to front (sky, far, mid, near,
// foreground; transparent PNG or WebP). Until they exist the panorama moves as one plane.
type Picture = {
  image: StaticImageData;
  mobile?: StaticImageData;
  focus: number;
};

export const realmPictures: Record<Realm, Picture> = {
  web: { image: realmWeb, focus: 0.62 },
  ai: { image: realmAi, focus: 0.5 },
  backend: { image: realmBackend, focus: 0.5 },
  game: { image: realmGame, focus: 0.5 },
};

// The quiet map of the four worlds, behind the pages that belong to none of them.
export const hubPicture: Picture = { image: hubMap, focus: 0.5 };

export const panorama: { image: StaticImageData; layers: readonly StaticImageData[] } = {
  image: heroPanorama,
  layers: [],
};

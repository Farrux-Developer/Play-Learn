import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { HomeHero } from "@/components/home/home-hero";
import { TrySection } from "@/components/home/try-section";
import { WorldPanels } from "@/components/home/world-panels";
import { PageShell } from "@/components/page";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

// The home page: the opening with the 3D worlds, real code to try at once, and the four worlds.
// The guide robot (the layout's LazyGuide) comes with the visitor's first move; a seed of the
// hidden five lies at the foot of the page.
export default function Home() {
  return (
    <PageShell className="relative max-w-none gap-0 px-0 py-0">
      <SmoothScroll />
      <HomeHero />
      <TrySection />
      <WorldPanels />
      <HiddenSeed id="home" className="absolute right-2 bottom-2" />
    </PageShell>
  );
}

import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { HomeHero } from "@/components/home/home-hero";
import { PageShell } from "@/components/page";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

// The home page is its opening: the headline, the button and the wheel of the four worlds. The
// guide robot (the layout's LazyGuide) comes with the visitor's first move, and a seed of the
// hidden five lies at the foot of the page.
export default function Home() {
  return (
    <PageShell className="relative max-w-none gap-0 px-0 py-0">
      <SmoothScroll />
      <HomeHero />
      <HiddenSeed id="home" className="absolute right-2 bottom-2" />
    </PageShell>
  );
}

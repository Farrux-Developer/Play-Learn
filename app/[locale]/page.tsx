import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { SmoothScroll } from "@/components/fx/smooth-scroll";
import { HiddenSeed } from "@/components/guide/hidden-seed";
import { HeroSection } from "@/components/hero/hero-section";
import { PageShell } from "@/components/page";
import { pageAlternates } from "@/lib/alternates";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: pageAlternates(await getLocale(), "/") };
}

// The home page is its opening alone: the name, one line about it, the button and the four
// directions, which reach the window's edges. The footer follows from the layout.
export default function Home() {
  return (
    <PageShell className="max-w-none gap-0 px-0 py-0">
      <SmoothScroll />
      <div className="relative">
        <HeroSection />
        {/* Right at the window's lower edge, where nobody looks first. */}
        <HiddenSeed id="home" className="absolute right-2 bottom-2" />
      </div>
    </PageShell>
  );
}

"use client";

import { ArrowRight, Pause, Play, Undo2 } from "lucide-react";
import type { MouseEvent, Ref } from "react";
import type { HeroDirection } from "@/components/hero/hero-names";
import { TourButton } from "@/components/tour/tour-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export type HeroWords = {
  // The button that leads to the hall of the games.
  start: string;
  // What to do with the carousel.
  hint: string;
  // The button of a chosen island.
  learn: string;
  // Puts the chosen island back on the ring.
  back: string;
  pause: string;
  resume: string;
};

type HeroPanelProps = {
  words: HeroWords;
  directions: readonly HeroDirection[];
  chosen: HeroDirection | undefined;
  // Whether the carousel turns, so that it can be paused.
  canPause: boolean;
  isPaused: boolean;
  onPause: () => void;
  onLearn: (event: MouseEvent<HTMLAnchorElement>) => void;
  onBack: () => void;
  learnRef: Ref<HTMLAnchorElement>;
};

// The buttons. On a phone the main one has a line of its own, and the line under it is kept when an
// island is chosen, so that nothing moves.
const row = "flex flex-wrap content-start items-center justify-center gap-2 max-[30rem]:min-h-27";

const mainButton = cn(buttonVariants({ size: "touch" }), "h-14 gap-2.5 px-8 text-base");

// What stands under the carousel: the way to the games and a word on how to choose, or, once an
// island is chosen, the button that goes into its game and a line about it. The line under the
// button keeps the height of the longest, so choosing moves nothing on the page.
export function HeroPanel({
  words,
  directions,
  chosen,
  canPause,
  isPaused,
  onPause,
  onLearn,
  onBack,
  learnRef,
}: HeroPanelProps) {
  return (
    <div className="flex w-full max-w-reading shrink-0 flex-col items-center gap-2 px-4 text-center">
      {chosen ? (
        <div key={chosen.id} data-testid="hero-chosen" className={cn("appear", row)}>
          <Link
            ref={learnRef}
            href={chosen.href}
            aria-label={chosen.learnLabel}
            onClick={onLearn}
            className={mainButton}
          >
            {words.learn}
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          <Button
            type="button"
            variant="outline"
            size="icon-touch"
            aria-label={words.back}
            onClick={onBack}
          >
            <Undo2 aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className={row}>
          <Link href="/play" className={mainButton}>
            {words.start}
            <ArrowRight aria-hidden="true" className="size-5" />
          </Link>
          {/* The two stay together when the line breaks. */}
          <div className="flex items-center gap-2">
            {canPause && (
              <Button
                type="button"
                variant="outline"
                size="icon-touch"
                aria-label={isPaused ? words.resume : words.pause}
                onClick={onPause}
              >
                {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </Button>
            )}
            <TourButton className="md:hidden" />
          </div>
        </div>
      )}
      <div className="grid text-sm text-muted-foreground sm:text-base" aria-live="polite">
        {[undefined, ...directions].map((direction) => (
          <p
            key={direction?.id ?? "hint"}
            className={cn(
              "col-start-1 row-start-1",
              direction?.id === chosen?.id ? "appear" : "invisible",
            )}
          >
            {direction?.text ?? words.hint}
          </p>
        ))}
      </div>
    </div>
  );
}

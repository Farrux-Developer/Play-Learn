"use client";

import { useEffect, useMemo, useRef } from "react";
import { IslandsScene } from "@/components/three/islands-scene";
import type { SlideProps } from "@/components/tour/slide-props";
import { type Carousel, type CarouselInput, restCarousel } from "@/lib/hero/carousel";
import { showHour } from "@/lib/theme/daylight";
import type { LandmarkId } from "@/lib/landmarks/tones";

const nothing = () => undefined;

// The hours the light runs through while the ring turns, and the seconds that takes.
const HOURS = [6, 20] as const;
const SECONDS = 6.5;

// The opening: the home page's carousel, with a day passing over it.
export default function CarouselSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef<LandmarkId | null>(null);
  const start = useMemo(() => restCarousel(), []);
  const carouselRef = useRef<Carousel>(start);
  const inputRef = useRef<CarouselInput>({
    chosen: null,
    shown: null,
    isHeld: false,
    isSlowed: false,
  });

  useEffect(() => {
    if (!isShown || isStill) return;
    const from = performance.now();
    const clock = setInterval(() => {
      const share = Math.min(1, (performance.now() - from) / 1000 / SECONDS);
      showHour(HOURS[0] + (HOURS[1] - HOURS[0]) * share);
    }, 50);

    return () => {
      clearInterval(clock);
      showHour(null);
    };
  }, [isShown, isStill]);

  return (
    <div ref={stageRef} className="absolute inset-0">
      <IslandsScene
        stageRef={stageRef}
        isActive={!isStill}
        isVisible
        onReady={onReady}
        onFail={onFail}
        hoveredRef={hoveredRef}
        carouselRef={carouselRef}
        inputRef={inputRef}
        isEntering={false}
        onStep={nothing}
      />
    </div>
  );
}

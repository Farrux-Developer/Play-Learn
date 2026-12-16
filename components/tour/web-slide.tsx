"use client";

import { useEffect, useState } from "react";
import { CoderCityScene } from "@/components/three/coder-city-scene";
import type { SlideProps } from "@/components/tour/slide-props";
import { measureForRules } from "@/lib/games/city/measure";
import { cityOf, type CityModel } from "@/lib/games/city/model";
import { viewKey } from "@/lib/games/city/rules";
import { CITY_STEP, tourCity } from "@/lib/tour-city";

const nothing = () => undefined;

// Coder City built from a page in four steps, as a learner's code would build it.
export default function WebSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const [models, setModels] = useState<readonly CityModel[]>([]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const view = viewKey();
    void Promise.all(tourCity.map((source) => measureForRules(source, [], view))).then((found) => {
      if (!isCurrent) return;
      setModels(
        found.flatMap((snapshots) => {
          const snapshot = snapshots.get(view);

          return snapshot ? [cityOf(snapshot)] : [];
        }),
      );
    }, onFail);

    return () => {
      isCurrent = false;
    };
  }, [onFail]);

  useEffect(() => {
    if (!isShown) return;
    const timer = setInterval(() => {
      setStep((value) => Math.min(tourCity.length - 1, value + 1));
    }, CITY_STEP * 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isShown]);

  const model = models.at(isStill ? -1 : step);

  return (
    model && (
      <CoderCityScene
        model={model}
        frameloop={isStill ? "demand" : "always"}
        hasEffects={false}
        still={isStill}
        orbit={step === tourCity.length - 1 ? 1 : 0}
        targets={[]}
        onTarget={nothing}
        onReady={onReady}
        onFail={onFail}
      />
    )
  );
}

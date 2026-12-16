"use client";

import { useId } from "react";

// One value the learner sets on a slider, with its name and its value as text.
export function SliderRow({
  label,
  value,
  text,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  // The value as it is read; the number itself by default.
  text?: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const shown = text ?? String(value);

  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm font-medium">
        {label}
        <span className="font-mono text-foreground tabular-nums">{shown}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        className="h-11 w-full accent-primary"
      />
    </div>
  );
}

// A slider through a list of values (learning rates, say), from the first to the last.
export function StepsRow({
  values,
  value,
  label,
  onChange,
}: {
  label: string;
  values: readonly number[];
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <SliderRow
      label={label}
      min={0}
      max={values.length - 1}
      step={1}
      value={Math.max(0, values.indexOf(value))}
      text={String(value)}
      onChange={(index) => {
        onChange(values.at(index) ?? value);
      }}
    />
  );
}

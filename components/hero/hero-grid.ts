// Where the hero's layers go. The canvas covers the whole hero. The stage is the 4:3 box that the
// resting camera frames: above the text on small screens, beside it on wide ones.
export const heroGrid = {
  root: "relative grid grid-cols-1 grid-rows-[auto_auto] items-center gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-1 lg:gap-4",
  canvas: "relative col-span-full row-span-full self-stretch",
  stage: "relative col-start-1 row-start-1 aspect-4/3 w-full lg:col-start-2",
  copy: "relative z-10 col-start-1 row-start-2 lg:row-start-1",
} as const;

// The moment of a shift that the world shows, in ticks and fractions of one. The page's player
// moves it (components/games/warehouse/shift-player.tsx) and the 3D scene reads it in every frame,
// so a shift plays without rendering React sixty times a second.
export type ShiftClock = { tick: number };

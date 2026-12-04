// Day streaks. A day is a calendar day in the learner's own time zone, written "YYYY-MM-DD".

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const msPerDay = 86_400_000;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Arithmetic happens in UTC, where every day lasts 24 hours.
function toUtc(day: string): number {
  return Date.parse(`${day}T00:00:00Z`);
}

function fromUtc(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export function isDayKey(value: string): boolean {
  if (!dayPattern.test(value)) return false;
  const time = toUtc(value);

  // Dates such as 30 February parse as a later day, so they do not survive the round trip.
  return !Number.isNaN(time) && fromUtc(time) === value;
}

export function addDays(day: string, amount: number): string {
  return fromUtc(toUtc(day) + amount * msPerDay);
}

export type StreakInfo = {
  // Consecutive days with progress, up to today or yesterday.
  current: number;
  // The longest such run ever.
  longest: number;
  activeToday: boolean;
};

export function streakInfo(days: readonly string[], today: string): StreakInfo {
  const past = [...new Set(days)].filter((day) => day <= today).sort();
  let longest = 0;
  let run = 0;
  let previous: string | undefined;

  for (const day of past) {
    run = previous !== undefined && addDays(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  const activeToday = previous === today;
  // Yesterday's run is still alive: there is the rest of today to extend it.
  const alive = activeToday || previous === addDays(today, -1);

  return { current: alive ? run : 0, longest, activeToday };
}

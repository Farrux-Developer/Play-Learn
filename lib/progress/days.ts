// Days. A day is a calendar day in the learner's own time zone, written "YYYY-MM-DD".

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isDayKey(value: string): boolean {
  if (!dayPattern.test(value)) return false;
  // Read in UTC, where no clock change shifts the day.
  const time = Date.parse(`${value}T00:00:00Z`);

  // Dates such as 30 February parse as a later day, so they do not survive the round trip.
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

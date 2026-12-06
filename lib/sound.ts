// Short sounds for a solved task, a finished lesson and a new level, made by the browser's own
// synthesiser: no file to download. They are off until the learner turns them on (the switch on
// the profile card), and the choice is kept in this browser.

export type SoundKind = "task" | "lesson" | "level";

const STORAGE_KEY = "play-learn-sound";
const listeners = new Set<() => void>();
let context: AudioContext | undefined;

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundOn(on: boolean): void {
  try {
    if (on) localStorage.setItem(STORAGE_KEY, "on");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage refused (a private window): the choice lasts for this page only.
  }
  // Made inside the click that turned sound on, so the browser lets it play later.
  if (on) audio();
  for (const listener of listeners) listener();
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changed it.
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function audio(): AudioContext | undefined {
  if (typeof AudioContext === "undefined") return undefined;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();

  return context;
}

// Notes, in hertz, played one after the other.
const tunes: Record<SoundKind, { notes: number[]; step: number; wave: OscillatorType }> = {
  task: { notes: [659.25, 880], step: 0.09, wave: "sine" },
  lesson: { notes: [523.25, 659.25, 783.99], step: 0.11, wave: "triangle" },
  level: { notes: [523.25, 659.25, 783.99, 1046.5], step: 0.12, wave: "triangle" },
};

export function playSound(kind: SoundKind): void {
  if (!isSoundOn()) return;
  const output = audio();
  if (!output) return;

  const { notes, step, wave } = tunes[kind];
  const start = output.currentTime + 0.02;
  notes.forEach((frequency, index) => {
    const at = start + index * step;
    const oscillator = output.createOscillator();
    const gain = output.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    // A soft attack and a short fade, quiet enough not to startle.
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.12, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + step * 2.4);
    oscillator.connect(gain).connect(output.destination);
    oscillator.start(at);
    oscillator.stop(at + step * 2.5);
  });
}

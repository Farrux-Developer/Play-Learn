// Soft interface sounds, made with the Web Audio API: no files to download. Each is one or two sine
// tones with a gentle attack and a long fade, quiet by design. Nothing plays unless the learner has
// switched sounds on (store/sound-store.ts), and the audio context is created at the first sound.

export type SoundName = "tap" | "success" | "win";

// The notes of each sound, in hertz, with when each starts (seconds) and how long it rings.
const scores: Record<SoundName, readonly { freq: number; at: number; length: number }[]> = {
  tap: [{ freq: 660, at: 0, length: 0.12 }],
  success: [
    { freq: 523.25, at: 0, length: 0.25 },
    { freq: 783.99, at: 0.09, length: 0.35 },
  ],
  win: [
    { freq: 523.25, at: 0, length: 0.3 },
    { freq: 659.25, at: 0.1, length: 0.3 },
    { freq: 783.99, at: 0.2, length: 0.3 },
    { freq: 1046.5, at: 0.3, length: 0.6 },
  ],
};

const VOLUME = 0.06;

let context: AudioContext | undefined;

export function playSound(name: SoundName): void {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  context ??= new AudioContext();
  const now = context.currentTime;

  for (const { freq, at, length } of scores[name]) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(0, now + at);
    gain.gain.linearRampToValueAtTime(VOLUME, now + at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + at);
    oscillator.stop(now + at + length + 0.05);
  }
}

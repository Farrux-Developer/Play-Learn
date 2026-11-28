/**
 * Synthesized WebAudio feedback (5 sounds: tap, success, star, levelUp, softError).
 * Gain <= 0.2, off by default, zero external audio files.
 */
import { progress } from './store';

export type SoundEffect = 'tap' | 'success' | 'star' | 'levelUp' | 'softError';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  peakGain: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.min(0.2, peakGain), now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(fx: SoundEffect): void {
  if (!progress.value.settings.sound) return;
  const ctx = getCtx();
  if (!ctx) return;

  switch (fx) {
    case 'tap':
      playTone(ctx, 420, 0, 0.055, 'triangle', 0.08);
      break;
    case 'success':
      playTone(ctx, 523.25, 0, 0.11, 'triangle', 0.14);
      playTone(ctx, 659.25, 0.07, 0.16, 'triangle', 0.15);
      break;
    case 'star':
      playTone(ctx, 783.99, 0, 0.13, 'sine', 0.14);
      playTone(ctx, 987.77, 0.06, 0.18, 'sine', 0.16);
      break;
    case 'levelUp':
      playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.15);
      playTone(ctx, 659.25, 0.09, 0.12, 'triangle', 0.15);
      playTone(ctx, 783.99, 0.18, 0.14, 'triangle', 0.16);
      playTone(ctx, 1046.5, 0.28, 0.24, 'sine', 0.18);
      break;
    case 'softError':
      playTone(ctx, 280, 0, 0.11, 'sine', 0.12);
      playTone(ctx, 220, 0.09, 0.15, 'sine', 0.1);
      break;
  }
}

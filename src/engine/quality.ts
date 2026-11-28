import { signal } from '@preact/signals';
import { progress, updateSettings } from './store';

export const qualityTier = signal<'mid' | 'lite'>('mid');

export function applyHtmlSurfaceAndMotion(): void {
  if (typeof document === 'undefined') return;
  const s = progress.value.settings;
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const saveData =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);

  const isPaused = s.reduceMotion || Boolean(reduced);
  const isLite = s.liteMode || isPaused || saveData || qualityTier.value === 'lite';

  document.documentElement.dataset.motion = isPaused ? 'paused' : 'active';
  document.documentElement.dataset.tier = isLite ? 'lite' : 'mid';
}

export function initQualitySampler(): void {
  applyHtmlSurfaceAndMotion();
  if (typeof window === 'undefined' || typeof performance === 'undefined') return;
  if (progress.value.settings.liteMode) {
    qualityTier.value = 'lite';
    return;
  }

  let frameCount = 0;
  let last = performance.now();
  const deltas: number[] = [];

  const tick = (now: number) => {
    deltas.push(now - last);
    last = now;
    frameCount += 1;
    if (frameCount < 60) {
      window.requestAnimationFrame(tick);
      return;
    }
    const sorted = [...deltas].sort((a, b) => a - b);
    const p75 = sorted[Math.floor(sorted.length * 0.75)] ?? 16.7;
    if (p75 > 24) {
      qualityTier.value = 'lite';
      updateSettings({ liteMode: true });
    }
    applyHtmlSurfaceAndMotion();
  };

  window.requestAnimationFrame(tick);
}

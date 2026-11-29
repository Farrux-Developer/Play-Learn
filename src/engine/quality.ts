import { signal } from '@preact/signals';
import { ensureDyslexiaFont, ensureLocaleAssets } from '@/i18n';
import { progress, updateSettings } from './store';

export const qualityTier = signal<'mid' | 'lite'>('mid');

export function resolveActiveSurface(isGameRoute = false): 'paper' | 'blueprint' {
  const theme = progress.value.settings.theme;
  if (theme === 'dark') return 'blueprint';
  if (theme === 'light') return isGameRoute ? 'blueprint' : 'paper';
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'blueprint';
  }
  return isGameRoute ? 'blueprint' : 'paper';
}

export function applyHtmlSurfaceAndMotion(isGameRoute = false): void {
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
  document.documentElement.dataset.surface = resolveActiveSurface(isGameRoute);
  void ensureDyslexiaFont(s.dyslexiaMode);
  void ensureLocaleAssets(s.locale);
}

export function initQualitySampler(): void {
  applyHtmlSurfaceAndMotion(false);
  if (typeof window === 'undefined' || typeof performance === 'undefined') return;

  const mqDark = window.matchMedia?.('(prefers-color-scheme: dark)');
  if (mqDark) {
    mqDark.addEventListener('change', () => applyHtmlSurfaceAndMotion(false));
  }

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
    applyHtmlSurfaceAndMotion(false);
  };

  window.requestAnimationFrame(tick);
}

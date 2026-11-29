import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { UZ } from '@/i18n/uz';
import { CheckIcon, DownloadIcon } from './icons';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const deferredPromptSig = signal<BeforeInstallPromptEvent | null>(null);
const isStandaloneSig = signal<boolean>(false);
const isOnlineSig = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
export const offlineReadySig = signal<boolean>(false);

let listenersAttached = false;

export function initPwaListeners(): void {
  if (typeof window === 'undefined' || listenersAttached) return;
  listenersAttached = true;

  const checkStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  isStandaloneSig.value = checkStandalone();
  isOnlineSig.value = navigator.onLine;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPromptSig.value = e as BeforeInstallPromptEvent;
  });

  window.addEventListener('appinstalled', () => {
    deferredPromptSig.value = null;
    isStandaloneSig.value = true;
  });

  window.addEventListener('online', () => {
    isOnlineSig.value = true;
  });

  window.addEventListener('offline', () => {
    isOnlineSig.value = false;
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then(() => {
        offlineReadySig.value = true;
      })
      .catch(() => {
        // Ignore if service worker unavailable in unsupported browser context
      });
  }
}

export function useOnlineStatus(): boolean {
  useEffect(() => {
    initPwaListeners();
  }, []);
  return isOnlineSig.value;
}

export function PwaInstallButton(): JSX.Element | null {
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    initPwaListeners();
  }, []);

  if (isStandaloneSig.value) return null;

  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream;

  const handleInstall = async () => {
    const evt = deferredPromptSig.value;
    if (evt) {
      await evt.prompt();
      const choice = await evt.userChoice;
      if (choice.outcome === 'accepted') {
        deferredPromptSig.value = null;
      }
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  if (!deferredPromptSig.value && !isIos) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className="ws-key min-h-[48px] bg-[var(--surface-raised)] text-[var(--on-surface)] text-sm px-3"
      >
        <DownloadIcon size={16} />
        <span>Ilovani oʻrnatish</span>
      </button>

      {showIosGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-pwa-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
        >
          <div className="max-w-md w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] p-6 border-2 border-[var(--line-strong)] shadow-[var(--sh-3)]">
            <h2 id="ios-pwa-title" className="text-xl font-bold text-[var(--on-surface)] mb-2">
              iPhone / iPad da oʻrnatish
            </h2>
            <p className="text-sm text-[var(--on-surface-muted)] mb-4">
              Safari pastidagi &quot;Ulashish&quot; tugmasini bosing va &quot;Bosh ekranga qoʻshish&quot; bandini tanlang. Shundan soʻng akademiya internetsiz ham ochiladi.
            </p>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="ws-key ws-key--primary w-full"
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineCacheButton(): JSX.Element {
  const [caching, setCaching] = useState(false);
  const [cachedNote, setCachedNote] = useState<string>('');

  const handlePrecache = async () => {
    setCaching(true);
    setCachedNote('');
    try {
      const urls = ['/', '/yol', '/oyinlar', '/loyihalar', '/oqituvchi', '/lugat', '/icon.svg'];
      if ('caches' in window) {
        const cache = await caches.open('oyna-manual-precache-v1');
        await Promise.allSettled(urls.map((u) => cache.add(u)));
      }
      // Also preload lazy game chunks into browser/SW cache
      await Promise.allSettled([
        import('../games/robot-labirint/RobotLabirintGame'),
        import('../games/sikl-konveyeri/SiklKonveyeriGame'),
      ]);
      offlineReadySig.value = true;
      setCachedNote(UZ.profile.offlineReady);
    } catch {
      setCachedNote('Keshlash yakunlandi');
    } finally {
      setCaching(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handlePrecache}
        disabled={caching}
        className="ws-key ws-key--primary text-sm"
      >
        <DownloadIcon size={17} />
        <span>{caching ? 'Yuklanmoqda...' : UZ.profile.offlineCacheBtn}</span>
      </button>
      {(offlineReadySig.value || cachedNote) && (
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ok-ink)]">
          <CheckIcon size={16} />
          <span>{cachedNote || UZ.profile.offlineReady}</span>
        </span>
      )}
    </div>
  );
}

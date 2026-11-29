import { signal } from '@preact/signals';

export type MatchedRoute =
  | { name: 'home' }
  | { name: 'yol' }
  | { name: 'track'; trek: string }
  | { name: 'lesson'; id: string }
  | { name: 'games' }
  | { name: 'game'; id: string }
  | { name: 'projects' }
  | { name: 'teacher' }
  | { name: 'profile' }
  | { name: 'glossary' }
  | { name: 'notfound'; path: string };

export const currentPath = signal<string>(
  typeof window !== 'undefined' ? window.location.pathname : '/'
);
export const currentSearch = signal<string>(
  typeof window !== 'undefined' ? window.location.search : ''
);

export function matchRoute(pathname: string): MatchedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { name: 'home' };
  if (clean === '/yol') return { name: 'yol' };
  if (clean === '/oyinlar') return { name: 'games' };
  if (clean === '/loyihalar') return { name: 'projects' };
  if (clean === '/oqituvchi') return { name: 'teacher' };
  if (clean === '/men') return { name: 'profile' };
  if (clean === '/lugat') return { name: 'glossary' };

  const yolMatch = clean.match(/^\/yol\/([a-z0-9-]+)$/);
  if (yolMatch) return { name: 'track', trek: yolMatch[1]! };

  const darsMatch = clean.match(/^\/dars\/([a-z0-9-]+)$/);
  if (darsMatch) return { name: 'lesson', id: darsMatch[1]! };

  const oyinMatch = clean.match(/^\/oyin\/([a-z0-9-]+)$/);
  if (oyinMatch) return { name: 'game', id: oyinMatch[1]! };

  return { name: 'notfound', path: clean };
}

export function navigate(to: string, options?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return;
  const url = new URL(to, window.location.origin);
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    return;
  }
  const apply = () => {
    if (options?.replace) {
      window.history.replaceState({}, '', url.pathname + url.search);
    } else {
      window.history.pushState({}, '', url.pathname + url.search);
    }
    currentPath.value = url.pathname;
    currentSearch.value = url.search;
    window.scrollTo(0, 0);
    window.requestAnimationFrame(() => {
      const h1 = document.querySelector('main h1') as HTMLElement | null;
      if (h1) {
        h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    });
  };

  const doc = document as Document & { startViewTransition?: (cb: () => void) => void };
  const motionPaused = document.documentElement.dataset.motion === 'paused';
  if (!motionPaused && typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(apply);
  } else {
    apply();
  }
}

export function initRouter(): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const onPop = () => {
    currentPath.value = window.location.pathname;
    currentSearch.value = window.location.search;
  };
  window.addEventListener('popstate', onPop);
  return () => window.removeEventListener('popstate', onPop);
}

export function setPageTitle(title: string): void {
  if (typeof document !== 'undefined') {
    document.title = `${title} — Oʻyna va oʻrgan`;
  }
}

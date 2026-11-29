import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren, JSX } from 'preact';
import { Moon, Sun } from 'lucide-react';
import { LESSON_SUMMARIES, searchAcademy } from '@/content';
import { applyHtmlSurfaceAndMotion } from '@/engine/quality';
import { currentPath, navigate, type MatchedRoute } from '@/engine/router';
import {
  addDays,
  completedLessonCount,
  devMutate,
  getIsoDate,
  progress,
  resetProgress,
  updateSettings,
  type Locale,
} from '@/engine/store';
import { currentMessages } from '@/i18n';
import {
  BookNavIcon,
  BrandLogo,
  GameNavIcon,
  HomeNavIcon,
  MapNavIcon,
  ProfileNavIcon,
  ProjectsNavIcon,
  SearchIcon,
  TeacherNavIcon,
} from './icons';
import { PwaInstallButton, useOnlineStatus } from './PwaControls';

interface ShellProps {
  route: MatchedRoute;
  children: ComponentChildren;
}

export function Shell({ route, children }: ShellProps): JSX.Element {
  const isOnline = useOnlineStatus();
  const m = currentMessages.value;
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [devOpen, setDevOpen] = useState(false);

  const isGame = route.name === 'game';
  const isLesson = route.name === 'lesson';
  const hideChrome = isLesson;

  useEffect(() => {
    applyHtmlSurfaceAndMotion(isGame);
  }, [isGame, progress.value.settings.theme, progress.value.settings.dyslexiaMode, progress.value.settings.locale]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const path = currentPath.value;
  const doneCount = completedLessonCount.value;
  const totalLessons = LESSON_SUMMARIES.length;
  const activeLocale = progress.value.settings.locale;
  const activeTheme = progress.value.settings.theme;

  const navItems = [
    { href: '/', label: m.nav.home, icon: HomeNavIcon, active: path === '/' },
    { href: '/yol', label: m.nav.yol, icon: MapNavIcon, active: path.startsWith('/yol') },
    {
      href: '/oyinlar',
      label: m.nav.games,
      icon: GameNavIcon,
      active: path.startsWith('/oyin'),
    },
    {
      href: '/loyihalar',
      label: m.nav.projects,
      icon: ProjectsNavIcon,
      active: path === '/loyihalar',
    },
    {
      href: '/men',
      label: m.nav.profile,
      icon: ProfileNavIcon,
      active: path === '/men',
    },
  ];

  const hits = searchAcademy(query);

  const handleLink = (e: Event, href: string) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(href);
  };

  const toggleTheme = () => {
    const next = activeTheme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  };

  const cycleLocale = () => {
    const order: Locale[] = ['uz', 'ru', 'en'];
    const next = order[(order.indexOf(activeLocale) + 1) % order.length]!;
    updateSettings({ locale: next });
  };

  if (hideChrome) {
    return (
      <div className="min-h-dvh ws-surface-paper">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--c-saffron)] focus:text-[var(--c-ink)] focus:font-bold focus:rounded-lg"
        >
          Asosiy mazmunga oʻtish
        </a>
        <main id="main-content" className="max-w-4xl mx-auto px-4 py-4">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div
      className={`min-h-dvh ${isGame ? 'ws-surface-blueprint' : 'ws-surface-paper'} ${
        isDesktop ? 'lg:pl-60' : 'pb-24'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--c-saffron)] focus:text-[var(--c-ink)] focus:font-bold focus:rounded-lg"
      >
        Asosiy mazmunga oʻtish
      </a>

      {isDesktop ? (
        <aside
          aria-label="Asosiy navigatsiya"
          className="fixed inset-y-0 left-0 w-60 bg-[var(--surface-raised)] border-r-2 border-[var(--line)] flex flex-col justify-between p-4 z-30 no-print"
        >
          <div className="space-y-5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="flex items-center gap-2.5 font-extrabold text-lg text-[var(--on-surface)] no-underline"
            >
              <BrandLogo size={34} />
              <span>{m.brand}</span>
            </a>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleLink(e, item.href)}
                    aria-current={item.active ? 'page' : undefined}
                    className={`flex items-center gap-3 min-h-[44px] px-3.5 rounded-[var(--r-card)] font-bold no-underline transition-colors ${
                      item.active
                        ? 'bg-[var(--accent)] text-[var(--on-accent)] shadow-[var(--sh-1)]'
                        : 'text-[var(--on-surface)] hover:bg-[var(--surface-inset)]'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </a>
                );
              })}

              <a
                href="/oqituvchi"
                onClick={(e) => handleLink(e, '/oqituvchi')}
                aria-current={path === '/oqituvchi' ? 'page' : undefined}
                className={`flex items-center gap-3 min-h-[44px] px-3.5 rounded-[var(--r-card)] font-bold no-underline transition-colors ${
                  path === '/oqituvchi'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)] shadow-[var(--sh-1)]'
                    : 'text-[var(--on-surface)] hover:bg-[var(--surface-inset)]'
                }`}
              >
                <TeacherNavIcon size={20} />
                <span>{m.nav.teacher}</span>
              </a>

              <a
                href="/lugat"
                onClick={(e) => handleLink(e, '/lugat')}
                aria-current={path === '/lugat' ? 'page' : undefined}
                className={`flex items-center gap-3 min-h-[44px] px-3.5 rounded-[var(--r-card)] font-bold no-underline transition-colors ${
                  path === '/lugat'
                    ? 'bg-[var(--accent)] text-[var(--on-accent)] shadow-[var(--sh-1)]'
                    : 'text-[var(--on-surface)] hover:bg-[var(--surface-inset)]'
                }`}
              >
                <BookNavIcon size={20} />
                <span>{m.nav.glossary}</span>
              </a>
            </nav>
          </div>

          <div className="space-y-3 border-t border-[var(--line)] pt-3">
            <div className="text-xs font-semibold text-[var(--on-surface-muted)]">
              {isOnline ? 'Onlayn · Keshlangan' : 'Oflayn rejim'}
            </div>
            <PwaInstallButton />
          </div>
        </aside>
      ) : (
        <nav
          aria-label="Pastki navigatsiya"
          className="fixed bottom-0 inset-x-0 z-30 bg-[var(--surface-raised)] border-t-2 border-[var(--line-strong)] px-1.5 py-1 grid grid-cols-5 gap-1 no-print"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                aria-current={item.active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-[var(--r-card)] text-[11px] font-bold no-underline ${
                  item.active
                    ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'text-[var(--on-surface)]'
                }`}
              >
                <Icon size={18} />
                <span className="mt-0.5 truncate max-w-full px-0.5">{item.label}</span>
              </a>
            );
          })}
        </nav>
      )}

      {/* Calm zero-points workshop utility header */}
      <header className="sticky top-0 z-20 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--line)] no-print">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {!isDesktop && (
              <a
                href="/"
                onClick={(e) => handleLink(e, '/')}
                className="flex items-center gap-2 font-extrabold text-base text-[var(--on-surface)] no-underline shrink-0"
              >
                <BrandLogo size={28} />
                <span className="hidden sm:inline">{m.brand}</span>
              </a>
            )}
            {!isOnline && (
              <span className="text-xs font-bold text-[var(--ok-ink)] px-2 py-1 rounded bg-[var(--surface-raised)] border border-[var(--line)]">
                Oflayn rejim
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <span
              className="px-2.5 py-1.5 rounded-[var(--r-card)] bg-[var(--surface-raised)] border border-[var(--line-strong)] text-xs sm:text-sm font-bold ws-tabular text-[var(--on-surface)]"
              title="Bajarilgan darslar"
            >
              {doneCount} / {totalLessons} dars
            </span>

            <button
              type="button"
              onClick={cycleLocale}
              aria-label="Tilni almashtirish"
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface-raised)] text-xs font-extrabold uppercase text-[var(--on-surface)] cursor-pointer"
            >
              {activeLocale}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Mavzuni almashtirish"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface-raised)] text-[var(--on-surface)] cursor-pointer"
            >
              {activeTheme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>

            {!isDesktop && (
              <a
                href="/lugat"
                onClick={(e) => handleLink(e, '/lugat')}
                aria-label={m.nav.glossary}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface-raised)] text-[var(--on-surface)]"
              >
                <BookNavIcon size={18} />
              </a>
            )}

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={`${m.nav.search} (Ctrl+K)`}
              className="inline-flex items-center gap-2 min-w-[44px] min-h-[44px] px-2.5 rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface-raised)] text-sm font-semibold text-[var(--on-surface)] cursor-pointer"
            >
              <SearchIcon size={18} />
              <span className="hidden md:inline">{m.nav.search}</span>
            </button>
          </div>
        </div>
        <div className="ws-girih-seam" aria-hidden="true" />
      </header>

      <main id="main-content" className="max-w-6xl mx-auto px-3 sm:px-4 py-5">
        {children}
      </main>

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Akademiya boʻylab qidirish"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-16"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="max-w-xl w-full rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-4 shadow-[var(--sh-3)]">
            <div className="flex items-center gap-2 mb-3">
              <SearchIcon size={20} />
              <input
                type="search"
                autoFocus
                value={query}
                onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
                placeholder="Dars, oʻyin, bosqich yoki atama izlang..."
                className="w-full min-h-[48px] rounded-[var(--r-card)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-base text-[var(--on-surface)]"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Yopish"
                className="min-w-[44px] min-h-[44px] rounded-[var(--r-card)] border border-[var(--line)] bg-[var(--surface)] font-bold text-[var(--on-surface)] cursor-pointer"
              >
                ×
              </button>
            </div>

            {query.trim() === '' ? (
              <p className="text-sm text-[var(--on-surface-muted)] px-1 py-2">
                Masalan: &quot;Buxoro&quot;, &quot;sikl&quot;, &quot;Robot labirint&quot; yoki &quot;oʻzgaruvchi&quot; (apostrof farqsiz ishlaydi).
              </p>
            ) : hits.length === 0 ? (
              <p className="text-sm text-[var(--on-surface-muted)] px-1 py-2">
                Hech narsa topilmadi. Boshqa soʻz kiriting.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--line)] max-h-80 overflow-y-auto">
                {hits.map((hit, idx) => (
                  <li key={`${hit.href}-${idx}`}>
                    <a
                      href={hit.href}
                      onClick={(e) => handleLink(e, hit.href)}
                      className="flex items-center justify-between gap-3 py-3 px-2 rounded-lg hover:bg-[var(--surface-inset)] no-underline text-[var(--on-surface)]"
                    >
                      <div>
                        <div className="font-bold text-sm">{hit.title}</div>
                        <div className="text-xs text-[var(--on-surface-muted)]">{hit.subtitle}</div>
                      </div>
                      <span className="text-xs font-bold uppercase text-[var(--info-ink)]">{hit.type}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {import.meta.env.DEV && (
        <div className="fixed bottom-20 lg:bottom-3 right-3 z-40 no-print">
          {!devOpen ? (
            <button
              type="button"
              onClick={() => setDevOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[var(--c-blueprint-deep)] text-[var(--c-chalk)] border border-[var(--c-saffron)] text-xs font-mono font-bold shadow cursor-pointer"
            >
              DEV
            </button>
          ) : (
            <div className="w-60 rounded-[var(--r-card)] bg-[var(--surface-raised)] border-2 border-[var(--c-saffron)] p-3 shadow-[var(--sh-3)] text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-[var(--on-surface)]">
                <span>Tekshiruv vositasi</span>
                <button type="button" onClick={() => setDevOpen(false)} className="px-2 py-0.5 border rounded cursor-pointer">
                  ×
                </button>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    devMutate((p) => ({
                      ...p,
                      reviewQueue: p.reviewQueue.map((r) => ({ ...r, dueDate: addDays(getIsoDate(), -2) })),
                    }))
                  }
                  className="p-2 rounded border border-[var(--line-strong)] bg-[var(--surface)] font-bold cursor-pointer"
                >
                  Takrorlash sanasini +2 kun oldinga surish
                </button>
                <button
                  type="button"
                  onClick={() => resetProgress(true)}
                  className="p-2 rounded border border-[var(--warn)] text-[var(--warn-ink)] font-bold cursor-pointer"
                >
                  Taraqqiyotni oʻchirish
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

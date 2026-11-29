import { useEffect, useState } from 'preact/hooks';
import type { ComponentType, JSX } from 'preact';
import { LESSON_SUMMARY_BY_ID, TRACK_BY_ID } from '@/content';
import { currentPath, initRouter, matchRoute, setPageTitle, type MatchedRoute } from '@/engine/router';
import { GAME_BY_ID } from '@/games/catalog';
import { currentMessages } from '@/i18n';
import { HomePage } from '@/routes/HomePage';
import { Shell } from '@/ui/Shell';

type RouteKey = Exclude<MatchedRoute['name'], 'home'>;

const LAZY_ROUTES: Record<RouteKey, () => Promise<ComponentType<Record<string, unknown>>>> = {
  yol: () => import('@/routes/YolPage').then((m) => m.YolPage as unknown as ComponentType<Record<string, unknown>>),
  track: () => import('@/routes/TrackPage').then((m) => m.TrackPage as unknown as ComponentType<Record<string, unknown>>),
  lesson: () => import('@/routes/LessonPage').then((m) => m.LessonPage as unknown as ComponentType<Record<string, unknown>>),
  games: () => import('@/routes/GamesCatalogPage').then((m) => m.GamesCatalogPage as unknown as ComponentType<Record<string, unknown>>),
  game: () => import('@/routes/GameRoutePage').then((m) => m.GameRoutePage as unknown as ComponentType<Record<string, unknown>>),
  projects: () => import('@/routes/ProjectsPage').then((m) => m.ProjectsPage as unknown as ComponentType<Record<string, unknown>>),
  teacher: () => import('@/routes/TeacherPage').then((m) => m.TeacherPage as unknown as ComponentType<Record<string, unknown>>),
  profile: () => import('@/routes/ProfilePage').then((m) => m.ProfilePage as unknown as ComponentType<Record<string, unknown>>),
  glossary: () => import('@/routes/GlossaryPage').then((m) => m.GlossaryPage as unknown as ComponentType<Record<string, unknown>>),
  notfound: () => import('@/routes/NotFoundPage').then((m) => m.NotFoundPage as unknown as ComponentType<Record<string, unknown>>),
};

export function App(): JSX.Element {
  useEffect(() => initRouter(), []);

  const route = matchRoute(currentPath.value);
  const m = currentMessages.value;
  const [loadedRoute, setLoadedRoute] = useState<{
    name: RouteKey;
    Comp: ComponentType<Record<string, unknown>>;
  } | null>(null);

  useEffect(() => {
    if (route.name === 'home') {
      setLoadedRoute(null);
      return;
    }
    let active = true;
    const key = route.name;
    void LAZY_ROUTES[key]().then((Comp) => {
      if (active) setLoadedRoute({ name: key, Comp });
    });
    return () => {
      active = false;
    };
  }, [route.name]);

  useEffect(() => {
    switch (route.name) {
      case 'home':
        setPageTitle(m.nav.home);
        break;
      case 'yol':
        setPageTitle(m.yol.title);
        break;
      case 'track': {
        const t = TRACK_BY_ID.get(route.trek);
        setPageTitle(t ? `${t.city} — ${t.title}` : 'Bosqich');
        break;
      }
      case 'lesson': {
        const l = LESSON_SUMMARY_BY_ID.get(route.id);
        setPageTitle(l ? l.title : 'Dars');
        break;
      }
      case 'games':
        setPageTitle(m.nav.games);
        break;
      case 'game': {
        const g = GAME_BY_ID.get(route.id);
        setPageTitle(g ? g.title : 'Oʻyin');
        break;
      }
      case 'projects':
        setPageTitle(m.projects.title);
        break;
      case 'teacher':
        setPageTitle(m.teacher.title);
        break;
      case 'profile':
        setPageTitle(m.nav.profile);
        break;
      case 'glossary':
        setPageTitle(m.nav.glossary);
        break;
      case 'notfound':
        setPageTitle('404');
        break;
    }
  }, [route, m]);

  let content: JSX.Element;
  if (route.name === 'home') {
    content = <HomePage />;
  } else if (loadedRoute && loadedRoute.name === route.name) {
    const Comp = loadedRoute.Comp;
    if (route.name === 'track') {
      content = <Comp trek={route.trek} />;
    } else if (route.name === 'lesson' || route.name === 'game') {
      content = <Comp id={route.id} />;
    } else {
      content = <Comp />;
    }
  } else {
    content = (
      <div className="rounded-[var(--r-panel)] bg-[var(--surface-raised)] border-2 border-[var(--line-strong)] p-6">
        <p className="text-sm font-bold text-[var(--on-surface-muted)]">Sahifa yuklanmoqda…</p>
      </div>
    );
  }

  return <Shell route={route}>{content}</Shell>;
}

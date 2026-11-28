import { useEffect } from 'preact/hooks';
import type { JSX } from 'preact';
import { LESSON_SUMMARY_BY_ID, TRACK_BY_ID } from '@/content';
import { currentPath, initRouter, matchRoute, setPageTitle } from '@/engine/router';
import { GAME_BY_ID } from '@/games/catalog';
import { UZ } from '@/i18n/uz';
import { GameRoutePage } from '@/routes/GameRoutePage';
import { GamesCatalogPage } from '@/routes/GamesCatalogPage';
import { GlossaryPage } from '@/routes/GlossaryPage';
import { HomePage } from '@/routes/HomePage';
import { LessonPage } from '@/routes/LessonPage';
import { NotFoundPage } from '@/routes/NotFoundPage';
import { ProfilePage } from '@/routes/ProfilePage';
import { TrackPage } from '@/routes/TrackPage';
import { YolPage } from '@/routes/YolPage';
import { Shell } from '@/ui/Shell';

export function App(): JSX.Element {
  useEffect(() => initRouter(), []);

  const route = matchRoute(currentPath.value);

  useEffect(() => {
    switch (route.name) {
      case 'home':
        setPageTitle(UZ.nav.home);
        break;
      case 'yol':
        setPageTitle(UZ.yol.title);
        break;
      case 'track': {
        const t = TRACK_BY_ID.get(route.trek);
        setPageTitle(t ? `${t.city} — ${t.title}` : 'Bekat');
        break;
      }
      case 'lesson': {
        const l = LESSON_SUMMARY_BY_ID.get(route.id);
        setPageTitle(l ? l.title : 'Dars');
        break;
      }
      case 'games':
        setPageTitle(UZ.nav.games);
        break;
      case 'game': {
        const g = GAME_BY_ID.get(route.id);
        setPageTitle(g ? g.title : 'Oʻyin');
        break;
      }
      case 'profile':
        setPageTitle(UZ.nav.profile);
        break;
      case 'glossary':
        setPageTitle(UZ.nav.glossary);
        break;
      case 'notfound':
        setPageTitle('404');
        break;
    }
  }, [route]);

  return (
    <Shell route={route}>
      {route.name === 'home' && <HomePage />}
      {route.name === 'yol' && <YolPage />}
      {route.name === 'track' && <TrackPage trek={route.trek} />}
      {route.name === 'lesson' && <LessonPage id={route.id} />}
      {route.name === 'games' && <GamesCatalogPage />}
      {route.name === 'game' && <GameRoutePage id={route.id} />}
      {route.name === 'profile' && <ProfilePage />}
      {route.name === 'glossary' && <GlossaryPage />}
      {route.name === 'notfound' && <NotFoundPage />}
    </Shell>
  );
}

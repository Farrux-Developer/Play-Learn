import { GLOSSARY, GLOSSARY_BY_ID } from './glossary';
import { LESSON_SUMMARIES, LESSON_SUMMARY_BY_ID, TRACKS, TRACK_BY_ID } from './tracks';
import type { GlossaryEntry, LessonDefinition, LessonSummary, TrackDefinition } from './types';
import { normalizeUzbekInput } from '@/i18n/apostrophe';
import type { ProgressV2 } from '@/engine/store';
import { GAME_CATALOG } from '@/games/catalog';

export {
  GLOSSARY,
  GLOSSARY_BY_ID,
  LESSON_SUMMARIES,
  LESSON_SUMMARY_BY_ID,
  TRACKS,
  TRACK_BY_ID,
};

const TRACK_LESSON_LOADERS: Record<string, () => Promise<LessonDefinition[]>> = {
  samarqand: () => import('./tracks/samarqand').then((m) => m.SAMARQAND_LESSONS),
  buxoro: () => import('./tracks/buxoro').then((m) => m.BUXORO_LESSONS),
  xiva: () => import('./tracks/xiva').then((m) => m.XIVA_LESSONS),
  nukus: () => import('./tracks/nukus').then((m) => m.NUKUS_LESSONS),
  navoiy: () => import('./tracks/navoiy').then((m) => m.NAVOIY_LESSONS),
  qarshi: () => import('./tracks/qarshi').then((m) => m.QARSHI_LESSONS),
  termiz: () => import('./tracks/termiz').then((m) => m.TERMIZ_LESSONS),
  jizzax: () => import('./tracks/jizzax').then((m) => m.JIZZAX_LESSONS),
  guliston: () => import('./tracks/guliston').then((m) => m.GULISTON_LESSONS),
  andijon: () => import('./tracks/andijon').then((m) => m.ANDIJON_LESSONS),
  fargona: () => import('./tracks/fargona').then((m) => m.FARGONA_LESSONS),
  toshkent: () => import('./tracks/toshkent').then((m) => m.TOSHKENT_LESSONS),
};

const trackCache = new Map<string, LessonDefinition[]>();

export async function loadTrackLessons(trackId: string): Promise<LessonDefinition[]> {
  const cached = trackCache.get(trackId);
  if (cached) return cached;
  const loader = TRACK_LESSON_LOADERS[trackId];
  if (!loader) return [];
  const lessons = await loader();
  trackCache.set(trackId, lessons);
  return lessons;
}

export async function loadLessonById(id: string): Promise<LessonDefinition | undefined> {
  const summary = LESSON_SUMMARY_BY_ID.get(id);
  if (!summary) return undefined;
  const trackLessons = await loadTrackLessons(summary.track);
  return trackLessons.find((l) => l.id === id);
}

export function getLessonsForTrack(trackId: string): LessonSummary[] {
  return LESSON_SUMMARIES.filter((l) => l.track === trackId).sort((a, b) => a.order - b.order);
}

export function isLessonUnlocked(
  lesson: Pick<LessonSummary, 'id' | 'track'>,
  progress: ProgressV2
): boolean {
  const trackLessons = getLessonsForTrack(lesson.track);
  const idx = trackLessons.findIndex((l) => l.id === lesson.id);
  if (idx <= 0) return true;
  const prev = trackLessons[idx - 1];
  return prev ? Boolean(progress.lessons[prev.id]?.completed) : true;
}

export function getNextRecommendedLesson(progress: ProgressV2): LessonSummary {
  // Prioritize Qarshi & Termiz for first-time workshop flow, then Samarqand -> Toshkent
  const preferredTrackOrder = [
    'qarshi',
    'termiz',
    'samarqand',
    'buxoro',
    'xiva',
    'nukus',
    'navoiy',
    'jizzax',
    'guliston',
    'andijon',
    'fargona',
    'toshkent',
  ];
  for (const tid of preferredTrackOrder) {
    for (const lesson of getLessonsForTrack(tid)) {
      if (!progress.lessons[lesson.id]?.completed) {
        return lesson;
      }
    }
  }
  return LESSON_SUMMARIES[0]!;
}

export function getTrackCompletion(
  track: TrackDefinition,
  progress: ProgressV2
): {
  done: number;
  total: number;
  pct: number;
} {
  const lessons = getLessonsForTrack(track.id);
  if (lessons.length === 0) return { done: 0, total: 0, pct: 0 };
  const done = lessons.filter((l) => progress.lessons[l.id]?.completed).length;
  return {
    done,
    total: lessons.length,
    pct: Math.round((done / lessons.length) * 100),
  };
}

export interface SearchHit {
  type: 'station' | 'lesson' | 'game' | 'term';
  title: string;
  subtitle: string;
  href: string;
}

export function searchAcademy(rawQuery: string): SearchHit[] {
  const q = normalizeUzbekInput(rawQuery);
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const t of TRACKS) {
    if (
      normalizeUzbekInput(t.city).includes(q) ||
      normalizeUzbekInput(t.title).includes(q)
    ) {
      hits.push({
        type: 'station',
        title: `${t.order}. ${t.city} — ${t.title}`,
        subtitle: `${t.lessonIds.length} ta dars`,
        href: `/yol/${t.id}`,
      });
    }
  }

  for (const l of LESSON_SUMMARIES) {
    if (
      normalizeUzbekInput(l.title).includes(q) ||
      l.objectives.some((o) => normalizeUzbekInput(o).includes(q))
    ) {
      const tr = TRACK_BY_ID.get(l.track);
      hits.push({
        type: 'lesson',
        title: l.title,
        subtitle: `${tr?.city ?? l.track} · ${l.minutes} daqiqa`,
        href: `/dars/${l.id}`,
      });
    }
  }

  for (const g of GAME_CATALOG) {
    if (
      normalizeUzbekInput(g.title).includes(q) ||
      normalizeUzbekInput(g.shortDesc).includes(q)
    ) {
      hits.push({
        type: 'game',
        title: g.title,
        subtitle: `${g.levelCount} daraja`,
        href: `/oyin/${g.id}`,
      });
    }
  }

  for (const entry of GLOSSARY as GlossaryEntry[]) {
    if (
      normalizeUzbekInput(entry.term).includes(q) ||
      normalizeUzbekInput(entry.uzTranslation).includes(q) ||
      normalizeUzbekInput(entry.definition).includes(q)
    ) {
      hits.push({
        type: 'term',
        title: entry.term,
        subtitle: entry.uzTranslation,
        href: `/lugat?q=${encodeURIComponent(entry.term)}`,
      });
    }
  }

  return hits.slice(0, 12);
}

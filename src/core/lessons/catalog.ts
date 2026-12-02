import { DEFAULT_LOCALE, type Locale } from '../../i18n/locale';
import { parseLesson } from './parse';
import type { Lesson } from './types';

const files = import.meta.glob<unknown>('../../data/lessons/*/*.json', { eager: true, import: 'default' });

/** Lecciones propias de un idioma, en orden. El idioma lo da la carpeta, no el JSON. */
export function ownLessons(locale: Locale): readonly Lesson[] {
  return Object.entries(files)
    .filter(([path]) => path.includes(`/lessons/${locale}/`))
    .map(([, value]) => ({ ...parseLesson(value), lang: locale }))
    .sort((a, b) => a.order - b.order);
}

/** La ruta la marca `base`; cada lección, la propia si existe. */
export function withFallback(base: readonly Lesson[], own: readonly Lesson[]): readonly Lesson[] {
  const byId = new Map(own.map((lesson) => [lesson.id, lesson]));
  return base.map((lesson) => byId.get(lesson.id) ?? lesson);
}

const cache = new Map<Locale, readonly Lesson[]>();

/** La ruta en un idioma; lo que le falte, en castellano. Los tests impiden publicar una no válida. */
export function lessonsFor(locale: Locale): readonly Lesson[] {
  const cached = cache.get(locale);
  if (cached) return cached;
  const own = ownLessons(locale);
  const lessons = locale === DEFAULT_LOCALE ? own : withFallback(lessonsFor(DEFAULT_LOCALE), own);
  cache.set(locale, lessons);
  return lessons;
}

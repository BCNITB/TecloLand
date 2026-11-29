import { t } from '../../i18n';
import { LESSONS } from './catalog';
import { customLessons } from './custom';
import type { Lesson } from './types';

/** Las de la ruta y, después, las añadidas desde archivos. */
export function allLessons(): readonly Lesson[] {
  return [...LESSONS, ...customLessons.all()];
}

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id) ?? customLessons.find(id);
}

export function lessonTitle({ title, titleKey }: Pick<Lesson, 'title' | 'titleKey'>): string {
  return title ? title : t(titleKey);
}

export interface StageGroup {
  stage: Lesson['stage'];
  lessons: readonly Lesson[];
}

/** Lecciones agrupadas por etapa, en el orden en que aparecen. */
export function groupByStage(lessons: readonly Lesson[]): StageGroup[] {
  const stages = [...new Set(lessons.map(({ stage }) => stage))];
  return stages.map((stage) => ({ stage, lessons: lessons.filter((lesson) => lesson.stage === stage) }));
}

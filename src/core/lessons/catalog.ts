import { parseLesson } from './parse';
import type { Lesson } from './types';

const files = import.meta.glob<unknown>('../../data/lessons/*.json', { eager: true, import: 'default' });

/** Lecciones en orden. Los datos van en el paquete: los tests impiden publicar uno no válido. */
export const LESSONS: readonly Lesson[] = Object.values(files)
  .map(parseLesson)
  .sort((a, b) => a.order - b.order);

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}

import type { Lesson, ProgressMap, SessionResult } from './types';

/** `unlockedAll`: el perfil ha abierto todas las lecciones. */
export function isUnlocked(lesson: Lesson, progress: ProgressMap, unlockedAll = false): boolean {
  return unlockedAll || lesson.unlock.requires.every((id) => progress[id]?.completed === true);
}

/** Primera lección abierta y sin terminar. */
export function nextLesson(
  lessons: readonly Lesson[],
  progress: ProgressMap,
  unlockedAll = false,
): Lesson | null {
  const isNext = (lesson: Lesson) =>
    !progress[lesson.id]?.completed && isUnlocked(lesson, progress, unlockedAll);
  return lessons.find(isNext) ?? null;
}

/** Terminar basta para completar; se guardan las mejores marcas. */
export function applyResult(progress: ProgressMap, result: SessionResult, playedAt: string): ProgressMap {
  const old = progress[result.lessonId];
  return {
    ...progress,
    [result.lessonId]: {
      completed: true,
      bestAccuracy: Math.max(old?.bestAccuracy ?? 0, result.accuracy),
      bestCpm: Math.max(old?.bestCpm ?? 0, result.cpm),
      attempts: (old?.attempts ?? 0) + 1,
      lastPlayedAt: playedAt,
    },
  };
}
